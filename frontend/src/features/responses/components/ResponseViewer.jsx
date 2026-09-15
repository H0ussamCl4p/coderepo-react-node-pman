import { useState } from "react";
import { JsonTreeViewer } from "./JsonTreeViewer.jsx";

export function ResponseViewer({ response, loading = false, error = null }) {
	const [activeTab, setActiveTab] = useState("body");
	const [viewMode, setViewMode] = useState("pretty");

	if (loading) {
		return (
			<div className="pman-empty-state">
				<div
					style={{
						width: "36px",
						height: "36px",
						border: "3px solid var(--blue-tint)",
						borderTopColor: "var(--blue)",
						borderRadius: "50%",
						animation: "app-boot-progress 800ms linear infinite",
					}}
				/>
				<h3 style={{ marginTop: "12px" }}>Sending request...</h3>
				<p style={{ margin: 0, fontSize: "13px" }}>Waiting for server response.</p>
			</div>
		);
	}

	if (error && !response) {
		return (
			<div className="pman-empty-state">
				<div style={{ fontSize: "36px" }}>⚠️</div>
				<h3 style={{ color: "var(--danger)" }}>Request Execution Failed</h3>
				<p style={{ maxWidth: "480px", margin: 0, fontSize: "13px", color: "var(--danger-ink)" }}>{error}</p>
			</div>
		);
	}

	if (!response) {
		return (
			<div className="pman-empty-state">
				<div style={{ fontSize: "40px", opacity: 0.5 }}>⚡</div>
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

	const passedChecksCount = checkResults.filter((c) => c.passed).length;

	return (
		<div className="pman-response-panel">
			{/* Response Status & Metrics Header */}
			<div className="pman-response-header">
				<div className="pman-response-metrics">
					<span className={`pman-status-badge ${getStatusClass(status)}`}>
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
				<div style={{ display: "flex", gap: "4px" }}>
					<button
						type="button"
						className={`pman-tab-item ${activeTab === "body" ? "active" : ""}`}
						onClick={() => setActiveTab("body")}
						style={{ padding: "6px 12px", fontSize: "12px" }}
					>
						Body
					</button>
					<button
						type="button"
						className={`pman-tab-item ${activeTab === "headers" ? "active" : ""}`}
						onClick={() => setActiveTab("headers")}
						style={{ padding: "6px 12px", fontSize: "12px" }}
					>
						Headers ({Object.keys(responseHeaders).length})
					</button>
					<button
						type="button"
						className={`pman-tab-item ${activeTab === "checks" ? "active" : ""}`}
						onClick={() => setActiveTab("checks")}
						style={{ padding: "6px 12px", fontSize: "12px" }}
					>
						Checks
						{checkResults.length > 0 && (
							<span
								style={{
									marginLeft: "4px",
									padding: "1px 6px",
									borderRadius: "8px",
									fontSize: "10px",
									fontWeight: "700",
									background:
										passedChecksCount === checkResults.length ? "var(--success-container)" : "var(--danger-container)",
									color: passedChecksCount === checkResults.length ? "var(--success)" : "var(--danger)",
								}}
							>
								{passedChecksCount}/{checkResults.length}
							</span>
						)}
					</button>
				</div>
			</div>

			{/* Pane Content */}
			<div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
				{activeTab === "body" && (
					<div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
						{isJson && (
							<div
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
					<div style={{ padding: "16px", overflowY: "auto" }}>
						<table className="kv-table">
							<thead>
								<tr>
									<th style={{ width: "35%" }}>Header Name</th>
									<th>Value</th>
								</tr>
							</thead>
							<tbody>
								{Object.entries(responseHeaders).map(([key, val]) => (
									<tr key={key}>
										<td style={{ color: "var(--blue)", fontFamily: "monospace", fontSize: "12px" }}>{key}</td>
										<td style={{ wordBreak: "break-all", fontFamily: "monospace", fontSize: "12px" }}>{val}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				{activeTab === "checks" && (
					<div style={{ padding: "16px", overflowY: "auto" }}>
						{checkResults.length === 0 ? (
							<div style={{ textAlign: "center", color: "var(--muted)", padding: "24px 0", fontSize: "13px" }}>
								No assertions configured for this request. Add checks under the "Checks" tab in the request builder.
							</div>
						) : (
							<table className="kv-table">
								<thead>
									<tr>
										<th style={{ width: "80px", textAlign: "center" }}>Status</th>
										<th style={{ width: "30%" }}>Check Type</th>
										<th>Message / Details</th>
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
														background: check.passed ? "var(--success-container)" : "var(--danger-container)",
														color: check.passed ? "var(--success)" : "var(--danger)",
													}}
												>
													{check.passed ? "PASS" : "FAIL"}
												</span>
											</td>
											<td style={{ fontSize: "12px", fontWeight: "500", color: "var(--ink)" }}>
												{check.type} {check.property ? `(${check.property})` : ""}
											</td>
											<td style={{ fontSize: "12px", color: check.passed ? "var(--ink-strong)" : "var(--danger)" }}>
												{check.message}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
