import { useId } from "react";

const CHECK_TYPE_LABELS = {
	statusCode: "Status Code Equals",
	maxLatency: "Response Time Under (ms)",
	jsonBodyKey: "JSON Body Key Equals",
};

const ADD_BUTTON_STYLE = {
	padding: "4px 10px",
	borderRadius: "6px",
	border: "1px solid var(--border)",
	background: "var(--field)",
	color: "var(--ink)",
	fontSize: "12px",
};

function getCheckError(check) {
	const expected = String(check.expectedValue ?? "").trim();
	if (!expected) return "Expected value is required.";
	if (check.type === "statusCode" && !/^[1-5]\d{2}$/.test(expected)) return "Enter an HTTP status code between 100 and 599.";
	if (check.type === "maxLatency" && !/^\d+$/.test(expected)) return "Enter the latency budget as a whole number of milliseconds.";
	if (check.type === "jsonBodyKey" && !String(check.property ?? "").trim()) return "Enter the JSON property path to assert on.";
	return null;
}

export function ChecksEditor({ checks = [], onChange }) {
	const uid = useId();

	const updateCheck = (index, field, val) => {
		const next = [...checks];
		next[index] = { ...next[index], [field]: val };
		onChange(next);
	};

	const removeCheck = (index) => {
		const next = checks.filter((_, i) => i !== index);
		onChange(next);
	};

	const addCheck = (type = "statusCode") => {
		let newCheck = {
			type,
			property: "",
			expectedValue: type === "statusCode" ? "200" : type === "maxLatency" ? "500" : "true",
			enabled: true,
		};
		if (type === "jsonBodyKey") {
			newCheck.property = "success";
		}
		onChange([...checks, newCheck]);
	};

	const invalidCount = checks.filter((check) => check.enabled !== false && getCheckError(check)).length;

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
				<span style={{ fontSize: "13px", color: "var(--muted)" }}>
					Assert conditions on the response. Evaluated automatically on Send and Collection Runner.
				</span>
				<div role="group" aria-label="Add an assertion check" style={{ display: "flex", gap: "8px" }}>
					<button type="button" onClick={() => addCheck("statusCode")} style={ADD_BUTTON_STYLE}>
						<span aria-hidden="true">+</span> Status Check
					</button>
					<button type="button" onClick={() => addCheck("maxLatency")} style={ADD_BUTTON_STYLE}>
						<span aria-hidden="true">+</span> Latency Check
					</button>
					<button type="button" onClick={() => addCheck("jsonBodyKey")} style={ADD_BUTTON_STYLE}>
						<span aria-hidden="true">+</span> JSON Body Check
					</button>
				</div>
			</div>

			{invalidCount > 0 && (
				<p style={{ margin: 0, fontSize: "12px", color: "var(--danger)" }}>
					{invalidCount === 1 ? "1 enabled check is incomplete" : `${invalidCount} enabled checks are incomplete`} and will not
					assert anything until fixed.
				</p>
			)}

			<table className="kv-table" aria-label="Response assertion checks">
				<thead>
					<tr>
						<th scope="col" style={{ width: "32px", textAlign: "center" }}>
							<span aria-hidden="true">✓</span>
							<span className="sr-only">Enabled</span>
						</th>
						<th scope="col" style={{ width: "25%" }}>
							Check Type
						</th>
						<th scope="col" style={{ width: "35%" }}>
							Property / Target
						</th>
						<th scope="col">Expected Value</th>
						<th scope="col" style={{ width: "36px" }}>
							<span className="sr-only">Actions</span>
						</th>
					</tr>
				</thead>
				<tbody>
					{checks.length === 0 ? (
						<tr>
							<td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: "16px" }}>
								No assertion checks configured. Add a check above to validate responses.
							</td>
						</tr>
					) : (
						checks.map((check, index) => {
							const checkError = getCheckError(check);
							const errorId = `${uid}-check-${index}-error`;
							const typeLabel = CHECK_TYPE_LABELS[check.type] || "check";
							return (
								<tr key={index}>
									<td style={{ textAlign: "center" }}>
										<input
											type="checkbox"
											className="kv-checkbox"
											checked={check.enabled !== false}
											onChange={(e) => updateCheck(index, "enabled", e.target.checked)}
											aria-label={`Run check ${index + 1}, ${typeLabel}`}
											title="Enable or disable this check"
										/>
									</td>
									<td>
										<select
											className="pman-method-select"
											style={{ width: "100%", height: "32px", fontSize: "12px" }}
											value={check.type}
											onChange={(e) => updateCheck(index, "type", e.target.value)}
											aria-label={`Type of check ${index + 1}`}
										>
											<option value="statusCode">{CHECK_TYPE_LABELS.statusCode}</option>
											<option value="maxLatency">{CHECK_TYPE_LABELS.maxLatency}</option>
											<option value="jsonBodyKey">{CHECK_TYPE_LABELS.jsonBodyKey}</option>
										</select>
									</td>
									<td>
										{check.type === "jsonBodyKey" ? (
											<input
												type="text"
												className="kv-input"
												placeholder="e.g. data.items[0].id or success"
												value={check.property || ""}
												onChange={(e) => updateCheck(index, "property", e.target.value)}
												aria-label={`JSON property path for check ${index + 1}`}
												aria-invalid={checkError && !String(check.property ?? "").trim() ? "true" : "false"}
												aria-describedby={checkError ? errorId : undefined}
											/>
										) : (
											<span style={{ fontSize: "12px", color: "var(--muted)", paddingLeft: "6px" }}>
												{check.type === "statusCode" ? "HTTP Status" : "Elapsed Latency (ms)"}
											</span>
										)}
									</td>
									<td>
										<input
											type="text"
											className="kv-input"
											placeholder={
												check.type === "statusCode" ? "200" : check.type === "maxLatency" ? "500" : "expected value"
											}
											value={check.expectedValue || ""}
											onChange={(e) => updateCheck(index, "expectedValue", e.target.value)}
											aria-label={`Expected value for check ${index + 1}`}
											aria-invalid={checkError ? "true" : "false"}
											aria-describedby={checkError ? errorId : undefined}
											style={checkError ? { borderColor: "var(--danger)" } : undefined}
										/>
										{checkError && (
											<span
												id={errorId}
												style={{ display: "block", padding: "2px 2px 0", fontSize: "11px", color: "var(--danger)" }}
											>
												{checkError}
											</span>
										)}
									</td>
									<td style={{ textAlign: "center" }}>
										<button
											type="button"
											className="kv-action-btn"
											onClick={() => removeCheck(index)}
											aria-label={`Remove check ${index + 1}, ${typeLabel}`}
											title="Remove check"
										>
											<span aria-hidden="true">✕</span>
										</button>
									</td>
								</tr>
							);
						})
					)}
				</tbody>
			</table>
		</div>
	);
}
