import { useId, useState } from "react";
import { JsonTreeViewer } from "./JsonTreeViewer.jsx";

const RESPONSE_TABS = [
	{ id: "body", label: "Body" },
	{ id: "headers", label: "Headers" },
	{ id: "checks", label: "Checks" },
];

const TAB_STYLE = { padding: "6px 12px", fontSize: "12px" };

export function ResponseViewer({ response, loading = false, error = null }) {
	const uid = useId();
	const [activeTab, setActiveTab] = useState("body");
	const [viewMode, setViewMode] = useState("pretty");

	const handleTabKeyDown = (e) => {
		const index = RESPONSE_TABS.findIndex((tab) => tab.id === activeTab);
		let next = null;
		if (e.key === "ArrowRight") next = (index + 1) % RESPONSE_TABS.length;
		else if (e.key === "ArrowLeft") next = (index - 1 + RESPONSE_TABS.length) % RESPONSE_TABS.length;
		else if (e.key === "Home") next = 0;
		else if (e.key === "End") next = RESPONSE_TABS.length - 1;
		if (next === null) return;
		e.preventDefault();
		setActiveTab(RESPONSE_TABS[next].id);
		document.getElementById(`${uid}-tab-${RESPONSE_TABS[next].id}`)?.focus();
	};

	if (loading) {
		return (
			<div className="pman-empty-state" aria-busy="true">
				<h3>Sending request...</h3>
				<div className="app-boot-progress">
					<span />
				</div>
				<p style={{ margin: 0, fontSize: "13px" }}>
					Waiting for the server response. The Send button stays disabled until it returns.
				</p>
			</div>
		);
	}

	if (error && !response) {
		return (
			<div className="pman-empty-state">
				<div style={{ fontSize: "36px" }} aria-hidden="true">
					⚠️
				</div>
				<h3 style={{ color: "var(--danger)" }}>Request Execution Failed</h3>
				<p style={{ maxWidth: "480px", margin: 0, fontSize: "13px", color: "var(--danger-ink)" }}>{error}</p>
				<p style={{ maxWidth: "480px", margin: 0, fontSize: "12px" }}>
					Check the URL, the selected environment variables, and that the target host is reachable, then send again.
				</p>
			</div>
		);
	}

	if (!response) {
		return (
			<div className="pman-empty-state">
				<div style={{ fontSize: "40px", opacity: 0.5 }} aria-hidden="true">
					⚡
				</div>
				<h3>No Response Yet</h3>
				<p style={{ margin: 0, fontSize: "13px" }}>
					Enter a URL and click <strong>Send</strong> (or press <kbd>Ctrl+Enter</kbd>) to view the HTTP response.
				</p>
			</div>
		);
	}

	const {
		status = 0,
		statusText = "",
		durationMs = 0,
		sizeBytes = 0,
		responseHeaders = {},
		responseText = "",
		isJson = false,
		jsonBody = null,
		checkResults = [],
	} = response;

	const getStatusClass = (code) => {
		if (code >= 200 && code < 300) return "pman-status-2xx";
		if (code >= 300 && code < 400) return "pman-status-3xx";
		if (code >= 400 && code < 600) return "pman-status-4xx";
		return "pman-status-4xx";
	};

	const formatSize = (bytes) => {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	};

	const headerEntries = Object.entries(responseHeaders);
	const passedChecksCount = checkResults.filter((c) => c.passed).length;
	const allChecksPassed = checkResults.length > 0 && passedChecksCount === checkResults.length;

	const tabCounts = { body: null, headers: headerEntries.length, checks: null };

	return (
		<div className="pman-response-panel">
			{/* Response Status & Metrics Header */}
			<div className="pman-response-header">
				<div className="pman-response-metrics">
					<span className={`pman-status-badge ${getStatusClass(status)}`}>
						<span className="sr-only">Response status </span>
						{status > 0 ? `${status} ${statusText}` : statusText || "ERROR"}
					</span>
					<span className="pman-metric-tag">
						Time: <strong>{durationMs} ms</strong>
					</span>
					<span className="pman-metric-tag">
						Size: <strong>{formatSize(sizeBytes)}</strong>
					</span>
				</div>

				{/* Sub tabs inside response (Body, Headers, Checks) */}
				<div role="tablist" aria-label="Response details" onKeyDown={handleTabKeyDown} style={{ display: "flex", gap: "4px" }}>
					{RESPONSE_TABS.map((tab) => (
						<button
							key={tab.id}
							type="button"
							id={`${uid}-tab-${tab.id}`}
							role="tab"
							aria-selected={activeTab === tab.id}
							aria-controls={`${uid}-panel-${tab.id}`}
							tabIndex={activeTab === tab.id ? 0 : -1}
							className={`pman-tab-item ${activeTab === tab.id ? "active" : ""}`}
							onClick={() => setActiveTab(tab.id)}
							style={TAB_STYLE}
						>
							{tab.label}
							{tabCounts[tab.id] !== null && ` (${tabCounts[tab.id]})`}
							{tab.id === "checks" && checkResults.length > 0 && (
								<span
									aria-label={`${passedChecksCount} of ${checkResults.length} checks passed`}
									style={{
										marginLeft: "4px",
										padding: "1px 6px",
										borderRadius: "8px",
										fontSize: "10px",
										fontWeight: "700",
										background: allChecksPassed ? "var(--success-container)" : "var(--danger-container)",
										color: allChecksPassed ? "var(--success)" : "var(--danger)",
									}}
								>
									{passedChecksCount}/{checkResults.length}
								</span>
							)}
						</button>
					))}
				</div>
			</div>

			{/* Pane Content */}
			<div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
				{activeTab === "body" && (
					<div
						id={`${uid}-panel-body`}
						role="tabpanel"
						aria-labelledby={`${uid}-tab-body`}
						tabIndex={0}
						style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}
					>
						{isJson && (
							<div
								role="group"
								aria-label="Response body view mode"
								style={{
									display: "flex",
									gap: "8px",
									padding: "6px 16px",
									borderBottom: "1px solid var(--border)",
									background: "var(--surface-muted)",
								}}
							>
								<button
									type="button"
									onClick={() => setViewMode("pretty")}
									aria-pressed={viewMode === "pretty"}
									style={{
										border: 0,
										background: viewMode === "pretty" ? "var(--field)" : "transparent",
										color: viewMode === "pretty" ? "var(--blue)" : "var(--muted)",
										padding: "3px 8px",
										borderRadius: "4px",
										fontSize: "11px",
										fontWeight: "500",
									}}
								>
									Pretty JSON
								</button>
								<button
									type="button"
									onClick={() => setViewMode("raw")}
									aria-pressed={viewMode === "raw"}
									style={{
										border: 0,
										background: viewMode === "raw" ? "var(--field)" : "transparent",
										color: viewMode === "raw" ? "var(--blue)" : "var(--muted)",
										padding: "3px 8px",
										borderRadius: "4px",
										fontSize: "11px",
										fontWeight: "500",
									}}
								>
									Raw
								</button>
							</div>
						)}

						{isJson && viewMode === "pretty" ? (
							<JsonTreeViewer data={jsonBody} rawString={responseText} />
						) : (
							<pre className="pman-code-viewer">{responseText || "(Empty response body)"}</pre>
						)}
					</div>
				)}

				{activeTab === "headers" && (
					<div
						id={`${uid}-panel-headers`}
						role="tabpanel"
						aria-labelledby={`${uid}-tab-headers`}
						tabIndex={0}
						style={{ padding: "16px", overflowY: "auto" }}
					>
						{headerEntries.length === 0 ? (
							<div style={{ textAlign: "center", color: "var(--muted)", padding: "24px 0", fontSize: "13px" }}>
								This response returned no headers.
							</div>
						) : (
							<table className="kv-table" aria-label="Response headers">
								<thead>
									<tr>
										<th scope="col" style={{ width: "35%" }}>
											Header Name
										</th>
										<th scope="col">Value</th>
									</tr>
								</thead>
								<tbody>
									{headerEntries.map(([key, val]) => (
										<tr key={key}>
											<td style={{ color: "var(--blue)", fontFamily: "monospace", fontSize: "12px" }}>{key}</td>
											<td style={{ wordBreak: "break-all", fontFamily: "monospace", fontSize: "12px" }}>{val}</td>
										</tr>
									))}
								</tbody>
							</table>
						)}
					</div>
				)}

				{activeTab === "checks" && (
					<div
						id={`${uid}-panel-checks`}
						role="tabpanel"
						aria-labelledby={`${uid}-tab-checks`}
						tabIndex={0}
						style={{ padding: "16px", overflowY: "auto" }}
					>
						{checkResults.length === 0 ? (
							<div style={{ textAlign: "center", color: "var(--muted)", padding: "24px 0", fontSize: "13px" }}>
								No assertions configured for this request. Add checks under the "Checks" tab in the request builder.
							</div>
						) : (
							<>
								<p
									style={{
										margin: "0 0 12px",
										fontSize: "13px",
										fontWeight: "600",
										color: allChecksPassed ? "var(--success)" : "var(--danger)",
									}}
								>
									{allChecksPassed
										? `All ${checkResults.length} assertions passed.`
										: `${checkResults.length - passedChecksCount} of ${checkResults.length} assertions failed.`}
								</p>
								<table className="kv-table" aria-label="Assertion results">
									<thead>
										<tr>
											<th scope="col" style={{ width: "80px", textAlign: "center" }}>
												Status
											</th>
											<th scope="col" style={{ width: "30%" }}>
												Check Type
											</th>
											<th scope="col">Message / Details</th>
										</tr>
									</thead>
									<tbody>
										{checkResults.map((check, idx) => (
											<tr key={idx}>
												<td style={{ textAlign: "center" }}>
													<span
														style={{
															display: "inline-block",
															padding: "2px 8px",
															borderRadius: "10px",
															fontSize: "11px",
															fontWeight: "700",
															background: check.passed
																? "var(--success-container)"
																: "var(--danger-container)",
															color: check.passed ? "var(--success)" : "var(--danger)",
														}}
													>
														{check.passed ? "PASS" : "FAIL"}
													</span>
												</td>
												<td style={{ fontSize: "12px", fontWeight: "500", color: "var(--ink)" }}>
													{check.type} {check.property ? `(${check.property})` : ""}
												</td>
												<td
													style={{
														fontSize: "12px",
														color: check.passed ? "var(--ink-strong)" : "var(--danger)",
													}}
												>
													{check.message}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
