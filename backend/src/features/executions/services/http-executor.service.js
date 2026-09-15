import { AppError } from "../../../shared/errors/app-error.js";

/**
 * Replace {{variable}} placeholders with values from environment
 */
export function resolveVariables(template, variables = []) {
	if (typeof template !== "string") return template;
	const varMap = new Map();
	for (const v of variables) {
		if (v.enabled !== false && v.key) {
			varMap.set(v.key.trim(), v.value ?? "");
		}
	}

	const missing = [];
	const resolved = template.replace(/\{\{([^{}]+)\}\}/g, (match, key) => {
		const trimmed = key.trim();
		if (varMap.has(trimmed)) {
			return varMap.get(trimmed);
		}
		missing.push(trimmed);
		return match;
	});

	if (missing.length > 0) {
		throw new AppError(
			400,
			"UNRESOLVED_VARIABLE",
			`The following variable(s) are not defined in the active environment: ${[...new Set(missing)].map((m) => `{{${m}}}`).join(", ")}`,
		);
	}

	return resolved;
}

/**
 * Resolve variables across key-value pairs (query params or headers)
 */
export function resolveRowVariables(rows = [], variables = []) {
	return rows
		.filter((row) => row && row.enabled !== false && row.key)
		.map((row) => ({
			key: resolveVariables(row.key, variables).trim(),
			value: resolveVariables(row.value ?? "", variables),
		}));
}

/**
 * Evaluate configured response checks
 */
export function evaluateChecks(checks = [], responseData, durationMs) {
	const results = [];
	for (const check of checks) {
		if (check.enabled === false) continue;
		let passed = false;
		let actualValue = "";
		let message = "";

		try {
			if (check.type === "statusCode") {
				const expected = parseInt(check.expectedValue, 10);
				actualValue = String(responseData.status);
				passed = responseData.status === expected;
				message = passed ? `Status code is ${expected}` : `Expected status ${expected}, got ${responseData.status}`;
			} else if (check.type === "maxLatency") {
				const maxAllowed = parseInt(check.expectedValue, 10);
				actualValue = `${durationMs}ms`;
				passed = durationMs <= maxAllowed;
				message = passed
					? `Response time ${durationMs}ms <= ${maxAllowed}ms`
					: `Response time ${durationMs}ms exceeded limit of ${maxAllowed}ms`;
			} else if (check.type === "jsonBodyKey") {
				const propPath = (check.property || "").trim();
				let current = responseData.jsonBody;
				if (!propPath) {
					actualValue = "No property specified";
					passed = false;
					message = "Property path is required for JSON body check";
				} else if (current === undefined || current === null) {
					actualValue = "Non-JSON response";
					passed = false;
					message = "Response body is not valid JSON";
				} else {
					const parts = propPath.split(".");
					for (const part of parts) {
						if (current && typeof current === "object" && part in current) {
							current = current[part];
						} else {
							current = undefined;
							break;
						}
					}
					actualValue = current !== undefined ? String(current) : "undefined";
					passed = String(current) === String(check.expectedValue);
					message = passed
						? `Property '${propPath}' equals '${check.expectedValue}'`
						: `Property '${propPath}' expected '${check.expectedValue}', got '${actualValue}'`;
				}
			}
		} catch (err) {
			passed = false;
			actualValue = "Error";
			message = `Assertion error: ${err.message}`;
		}

		results.push({
			type: check.type,
			property: check.property || "",
			expectedValue: String(check.expectedValue),
			actualValue,
			passed,
			message,
		});
	}
	return results;
}

/**
 * Execute HTTP Request via native fetch
 */
export async function executeHttpRequest({
	method = "GET",
	url = "",
	queryParams = [],
	headers = [],
	body = {},
	targetAuth = {},
	checks = [],
	environmentVariables = [],
	abortSignal = null,
}) {
	if (!url || typeof url !== "string") {
		throw new AppError(400, "INVALID_URL", "Target request URL is required.");
	}

	// 1. Resolve variables
	let resolvedUrl = resolveVariables(url.trim(), environmentVariables);
	if (!/^https?:\/\//i.test(resolvedUrl)) {
		resolvedUrl = `http://${resolvedUrl}`;
	}

	const resolvedQuery = resolveRowVariables(queryParams, environmentVariables);
	const resolvedHeaders = resolveRowVariables(headers, environmentVariables);

	// 2. Build URL with query params (supporting duplicates)
	let parsedUrl;
	try {
		parsedUrl = new URL(resolvedUrl);
	} catch {
		throw new AppError(400, "MALFORMED_URL", `Invalid URL format: '${resolvedUrl}'`);
	}

	for (const q of resolvedQuery) {
		parsedUrl.searchParams.append(q.key, q.value);
	}

	// 3. Assemble Headers map (lowercased lookup)
	const headerMap = {};
	for (const h of resolvedHeaders) {
		headerMap[h.key.toLowerCase()] = h.value;
	}

	// Explicitly NEVER forward PMan's own session auth token
	delete headerMap["x-auth-token"];

	// 4. Apply Target Authentication
	const authType = targetAuth.type || "none";
	if (authType === "bearer" && targetAuth.bearerToken) {
		const token = resolveVariables(targetAuth.bearerToken, environmentVariables);
		headerMap["authorization"] = `Bearer ${token}`;
	} else if (authType === "basic") {
		const user = resolveVariables(targetAuth.basicUsername || "", environmentVariables);
		const pass = resolveVariables(targetAuth.basicPassword || "", environmentVariables);
		const encoded = Buffer.from(`${user}:${pass}`).toString("base64");
		headerMap["authorization"] = `Basic ${encoded}`;
	} else if (authType === "apiKey" && targetAuth.apiKeyKey && targetAuth.apiKeyValue) {
		const key = resolveVariables(targetAuth.apiKeyKey, environmentVariables);
		const val = resolveVariables(targetAuth.apiKeyValue, environmentVariables);
		if (targetAuth.apiKeyAddTo === "query") {
			parsedUrl.searchParams.append(key, val);
		} else {
			headerMap[key.toLowerCase()] = val;
		}
	}

	// 5. Construct Body
	let requestBody = null;
	const upperMethod = method.toUpperCase();
	const canHaveBody = !["GET", "HEAD"].includes(upperMethod);

	if (canHaveBody && body) {
		const mode = body.mode || "none";
		if (mode === "json" && body.raw) {
			const resolvedRaw = resolveVariables(body.raw, environmentVariables);
			try {
				JSON.parse(resolvedRaw);
			} catch (err) {
				throw new AppError(400, "INVALID_JSON_BODY", `JSON Body syntax error: ${err.message}`);
			}
			requestBody = resolvedRaw;
			if (!headerMap["content-type"]) {
				headerMap["content-type"] = "application/json";
			}
		} else if (mode === "urlencoded" && Array.isArray(body.urlencoded)) {
			const resolvedRows = resolveRowVariables(body.urlencoded, environmentVariables);
			const searchParams = new URLSearchParams();
			for (const row of resolvedRows) {
				searchParams.append(row.key, row.value);
			}
			requestBody = searchParams.toString();
			if (!headerMap["content-type"]) {
				headerMap["content-type"] = "application/x-www-form-urlencoded";
			}
		} else if (mode === "raw" && body.raw) {
			requestBody = resolveVariables(body.raw, environmentVariables);
		}
	}

	// Snapshot of what is actually sent (with secret auth values redacted)
	const sanitizedHeaders = { ...headerMap };
	if (sanitizedHeaders["authorization"]) {
		sanitizedHeaders["authorization"] = "[REDACTED]";
	}

	const startTime = Date.now();
	let response;
	let responseText = "";
	let durationMs = 0;
	let sizeBytes = 0;
	let status = 0;
	let statusText = "";
	const responseHeaders = {};
	let jsonBody = null;
	let isJson = false;

	try {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(new Error("Request timeout (30s)")), 30000);

		if (abortSignal) {
			abortSignal.addEventListener("abort", () => controller.abort(abortSignal.reason));
		}

		try {
			response = await fetch(parsedUrl.toString(), {
				method: upperMethod,
				headers: headerMap,
				body: requestBody,
				signal: controller.signal,
				redirect: "follow",
			});
		} finally {
			clearTimeout(timeout);
		}

		durationMs = Date.now() - startTime;
		status = response.status;
		statusText = response.statusText;

		response.headers.forEach((val, key) => {
			responseHeaders[key] = val;
		});

		const contentType = responseHeaders["content-type"] || "";
		// Read response text (cap to 1MB)
		const rawBuffer = await response.arrayBuffer();
		sizeBytes = rawBuffer.byteLength;
		const cappedBuffer = rawBuffer.slice(0, 1024 * 1024);
		responseText = new TextDecoder("utf-8").decode(cappedBuffer);

		if (contentType.includes("application/json") || /^\s*[\{\[]/.test(responseText)) {
			try {
				jsonBody = JSON.parse(responseText);
				isJson = true;
			} catch {
				isJson = false;
			}
		}
	} catch (err) {
		durationMs = Date.now() - startTime;
		const isAbort = err.name === "AbortError" || abortSignal?.aborted;
		return {
			success: false,
			error: isAbort ? "Request cancelled or timed out." : `Network error: ${err.message}`,
			durationMs,
			sizeBytes: 0,
			status: 0,
			statusText: isAbort ? "CANCELLED" : "NETWORK_ERROR",
			responseHeaders: {},
			responseText: "",
			isJson: false,
			checkResults: [],
			requestSnapshot: {
				method: upperMethod,
				url: parsedUrl?.toString() || resolvedUrl,
				headers: sanitizedHeaders,
				body: requestBody || "",
				bodyMode: body?.mode || "none",
			},
		};
	}

	// 6. Evaluate response checks
	const checkResults = evaluateChecks(checks, { status, jsonBody, responseText, headers: responseHeaders }, durationMs);

	return {
		success: true,
		status,
		statusText,
		durationMs,
		sizeBytes,
		responseHeaders,
		responseText,
		isJson,
		jsonBody,
		checkResults,
		requestSnapshot: {
			method: upperMethod,
			url: parsedUrl.toString(),
			headers: sanitizedHeaders,
			body: requestBody || "",
			bodyMode: body?.mode || "none",
		},
	};
}
