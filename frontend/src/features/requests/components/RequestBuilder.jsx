import { useEffect, useId, useState } from "react";
import { KeyValueTable } from "./KeyValueTable.jsx";
import { BodyEditor } from "./BodyEditor.jsx";
import { AuthEditor } from "./AuthEditor.jsx";
import { ChecksEditor } from "./ChecksEditor.jsx";

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

const REQUEST_TABS = [
	{ id: "params", label: "Params" },
	{ id: "headers", label: "Headers" },
	{ id: "body", label: "Body" },
	{ id: "auth", label: "Auth" },
	{ id: "checks", label: "Checks" },
];

function getUrlWarning(url) {
	const trimmed = url.trim();
	if (!trimmed) return null;
	if (trimmed.includes("{{")) return trimmed.includes("}}") ? null : "Unclosed variable placeholder. Close it with }}.";
	if (/\s/.test(trimmed)) return "The URL contains spaces. Encode them as %20.";
	if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return "Missing protocol. Prefix the URL with http:// or https://.";
	return null;
}

export function RequestBuilder({ activeRequest, onChange, onSend, onSave, sending = false, saving = false, availableVariables = [] }) {
	const uid = useId();
	const [activeTab, setActiveTab] = useState("params");
	const url = activeRequest.url || "";
	const hasUrl = url.trim() !== "";
	const sendDisabled = sending || !hasUrl;

	// Keyboard shortcut: Ctrl+Enter / Cmd+Enter to send
	useEffect(() => {
		const handleKeyDown = (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
				e.preventDefault();
				if (!sendDisabled) onSend();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onSend, sendDisabled]);

	const updateField = (field, val) => {
		onChange({ ...activeRequest, [field]: val });
	};

	const handleTabKeyDown = (e) => {
		const index = REQUEST_TABS.findIndex((tab) => tab.id === activeTab);
		let next = null;
		if (e.key === "ArrowRight") next = (index + 1) % REQUEST_TABS.length;
		else if (e.key === "ArrowLeft") next = (index - 1 + REQUEST_TABS.length) % REQUEST_TABS.length;
		else if (e.key === "Home") next = 0;
		else if (e.key === "End") next = REQUEST_TABS.length - 1;
		if (next === null) return;
		e.preventDefault();
		setActiveTab(REQUEST_TABS[next].id);
		document.getElementById(`${uid}-tab-${REQUEST_TABS[next].id}`)?.focus();
	};

	const urlWarning = getUrlWarning(url);
	const enabledParamsCount = (activeRequest.queryParams || []).filter((r) => r.enabled !== false && r.key).length;
	const enabledHeadersCount = (activeRequest.headers || []).filter((r) => r.enabled !== false && r.key).length;
	const enabledChecksCount = (activeRequest.checks || []).filter((c) => c.enabled !== false).length;
	const hasBody = activeRequest.body && activeRequest.body.mode !== "none";
	const tabCounts = { params: enabledParamsCount, headers: enabledHeadersCount, checks: enabledChecksCount };

	const urlHint = sending
		? "Sending this request. The Send button is disabled until the response arrives."
		: urlWarning || (hasUrl ? null : "Enter a URL to enable Send. Environment variables can be referenced as {{variable}}.");

	return (
		<div className="pman-editor-panel">
			{/* Request Name and Collection Path */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
				<input
					type="text"
					value={activeRequest.name || "Untitled Request"}
					onChange={(e) => updateField("name", e.target.value)}
					aria-label="Request name"
					style={{
						background: "transparent",
						border: "0",
						color: "var(--ink-strong)",
						fontSize: "15px",
						fontWeight: "600",
						outline: "none",
						width: "60%",
					}}
					placeholder="Untitled Request"
				/>
				{activeRequest.collectionName && (
					<span
						style={{
							fontSize: "11px",
							color: "var(--muted)",
							background: "var(--field)",
							padding: "2px 8px",
							border: "1px solid var(--border)",
							borderRadius: "10px",
						}}
					>
						<span className="sr-only">Saved in collection </span>
						<span aria-hidden="true">📁 </span>
						{activeRequest.collectionName} {activeRequest.folderName ? `› ${activeRequest.folderName}` : ""}
					</span>
				)}
			</div>

			{/* URL and Action Bar */}
			<div className="pman-url-bar">
				<select
					value={activeRequest.method || "GET"}
					onChange={(e) => updateField("method", e.target.value)}
					aria-label="HTTP method"
					className={`pman-method-select method-${(activeRequest.method || "GET").toLowerCase()}`}
				>
					{HTTP_METHODS.map((m) => (
						<option key={m} value={m} className={`method-${m.toLowerCase()}`}>
							{m}
						</option>
					))}
				</select>

				<input
					id={`${uid}-url`}
					type="text"
					className="pman-url-input"
					placeholder="Enter request URL or {{baseUrl}}/endpoint"
					value={url}
					onChange={(e) => updateField("url", e.target.value)}
					aria-label="Request URL"
					aria-invalid={urlWarning ? "true" : "false"}
					aria-describedby={urlHint ? `${uid}-url-hint` : undefined}
					style={urlWarning ? { borderColor: "var(--danger)" } : undefined}
					title="Supports {{variable}} placeholders"
				/>

				<button
					type="button"
					className="pman-btn-send"
					onClick={onSend}
					disabled={sendDisabled}
					aria-busy={sending}
					aria-describedby={urlHint ? `${uid}-url-hint` : undefined}
					title={sending ? "Sending the request" : hasUrl ? "Send Request (Ctrl + Enter)" : "Enter a URL to send this request"}
				>
					{sending ? (
						<>
							<span
								className="app-boot-progress"
								aria-hidden="true"
								style={{ display: "inline-block", width: "36px", margin: 0 }}
							>
								<span />
							</span>
							Sending...
						</>
					) : (
						<>
							<span aria-hidden="true">▶</span> Send
						</>
					)}
				</button>

				<button
					type="button"
					className="pman-btn-save"
					onClick={onSave}
					disabled={saving}
					aria-busy={saving}
					title={saving ? "Saving request" : "Save Request into Collection"}
				>
					<span aria-hidden="true">💾</span> {saving ? "Saving..." : "Save"}
				</button>
			</div>

			{urlHint && (
				<p
					id={`${uid}-url-hint`}
					style={{ margin: "6px 2px 0", fontSize: "12px", color: urlWarning ? "var(--danger)" : "var(--muted)" }}
				>
					{urlHint}
				</p>
			)}

			{/* Editor Tabs */}
			<div role="tablist" aria-label="Request configuration" onKeyDown={handleTabKeyDown} className="pman-tabs-bar">
				{REQUEST_TABS.map((tab) => (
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
					>
						{tab.label}
						{tabCounts[tab.id] > 0 && (
							<span className="pman-tab-badge">
								{tabCounts[tab.id]}
								<span className="sr-only"> configured</span>
							</span>
						)}
						{tab.id === "body" && hasBody && (
							<>
								<span
									aria-hidden="true"
									style={{
										width: "6px",
										height: "6px",
										borderRadius: "50%",
										background: "var(--blue)",
										display: "inline-block",
									}}
								/>
								<span className="sr-only">payload set</span>
							</>
						)}
					</button>
				))}
			</div>

			{/* Tab Panes */}
			<div style={{ flex: 1, paddingTop: "4px" }}>
				{activeTab === "params" && (
					<div id={`${uid}-panel-params`} role="tabpanel" aria-labelledby={`${uid}-tab-params`} tabIndex={0}>
						<KeyValueTable
							rows={activeRequest.queryParams || []}
							onChange={(queryParams) => updateField("queryParams", queryParams)}
							keyPlaceholder="Parameter Key"
							valuePlaceholder="Value (or {{var}})"
							rowLabel="query parameter"
							tableLabel="Query parameters"
							showDescription
						/>
					</div>
				)}

				{activeTab === "headers" && (
					<div id={`${uid}-panel-headers`} role="tabpanel" aria-labelledby={`${uid}-tab-headers`} tabIndex={0}>
						<KeyValueTable
							rows={activeRequest.headers || []}
							onChange={(headers) => updateField("headers", headers)}
							keyPlaceholder="Header Name (e.g. Content-Type)"
							valuePlaceholder="Value"
							rowLabel="header"
							tableLabel="Request headers"
							showDescription
						/>
					</div>
				)}

				{activeTab === "body" && (
					<div id={`${uid}-panel-body`} role="tabpanel" aria-labelledby={`${uid}-tab-body`} tabIndex={0}>
						<BodyEditor
							body={activeRequest.body || { mode: "none", raw: "", urlencoded: [] }}
							onChange={(body) => updateField("body", body)}
						/>
					</div>
				)}

				{activeTab === "auth" && (
					<div id={`${uid}-panel-auth`} role="tabpanel" aria-labelledby={`${uid}-tab-auth`} tabIndex={0}>
						<AuthEditor
							auth={activeRequest.targetAuth || { type: "inherit" }}
							onChange={(targetAuth) => updateField("targetAuth", targetAuth)}
							isCollection={false}
						/>
					</div>
				)}

				{activeTab === "checks" && (
					<div id={`${uid}-panel-checks`} role="tabpanel" aria-labelledby={`${uid}-tab-checks`} tabIndex={0}>
						<ChecksEditor checks={activeRequest.checks || []} onChange={(checks) => updateField("checks", checks)} />
					</div>
				)}
			</div>
		</div>
	);
}
