import { useState, useEffect } from "react";
import { KeyValueTable } from "./KeyValueTable.jsx";
import { BodyEditor } from "./BodyEditor.jsx";
import { AuthEditor } from "./AuthEditor.jsx";
import { ChecksEditor } from "./ChecksEditor.jsx";

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

export function RequestBuilder({ activeRequest, onChange, onSend, onSave, sending = false, availableVariables = [] }) {
	const [activeTab, setActiveTab] = useState("params");

	// Keyboard shortcut: Ctrl+Enter / Cmd+Enter to send
	useEffect(() => {
		const handleKeyDown = (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
				e.preventDefault();
				onSend();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onSend]);

	const updateField = (field, val) => {
		onChange({ ...activeRequest, [field]: val });
	};

	const enabledParamsCount = (activeRequest.queryParams || []).filter((r) => r.enabled !== false && r.key).length;
	const enabledHeadersCount = (activeRequest.headers || []).filter((r) => r.enabled !== false && r.key).length;
	const enabledChecksCount = (activeRequest.checks || []).filter((c) => c.enabled !== false).length;
	const hasBody = activeRequest.body && activeRequest.body.mode !== "none";

	return (
		<div className="pman-editor-panel">
			{/* Request Name and Collection Path */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
				<input
					type="text"
					value={activeRequest.name || "Untitled Request"}
					onChange={(e) => updateField("name", e.target.value)}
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
						📁 {activeRequest.collectionName} {activeRequest.folderName ? `› ${activeRequest.folderName}` : ""}
					</span>
				)}
			</div>

			{/* URL and Action Bar */}
			<div className="pman-url-bar">
				<select
					value={activeRequest.method || "GET"}
					onChange={(e) => updateField("method", e.target.value)}
					className={`pman-method-select method-${(activeRequest.method || "GET").toLowerCase()}`}
				>
					{HTTP_METHODS.map((m) => (
						<option key={m} value={m} className={`method-${m.toLowerCase()}`}>
							{m}
						</option>
					))}
				</select>

				<input
					type="text"
					className="pman-url-input"
					placeholder="Enter request URL or {{baseUrl}}/endpoint"
					value={activeRequest.url || ""}
					onChange={(e) => updateField("url", e.target.value)}
					title="Supports {{variable}} placeholders"
				/>

				<button
					type="button"
					className="pman-btn-send"
					onClick={onSend}
					disabled={sending || !activeRequest.url?.trim()}
					title="Send Request (Ctrl + Enter)"
				>
					{sending ? (
						<>
							<span
								style={{
									display: "inline-block",
									width: "14px",
									height: "14px",
									border: "2px solid #fff",
									borderTopColor: "transparent",
									borderRadius: "50%",
									animation: "app-boot-progress 600ms linear infinite",
								}}
							/>
							Sending...
						</>
					) : (
						<>
							<span>▶</span> Send
						</>
					)}
				</button>

				<button type="button" className="pman-btn-save" onClick={onSave} title="Save Request into Collection">
					💾 Save
				</button>
			</div>

			{/* Editor Tabs */}
			<div className="pman-tabs-bar">
				<button
					type="button"
					className={`pman-tab-item ${activeTab === "params" ? "active" : ""}`}
					onClick={() => setActiveTab("params")}
				>
					Params
					{enabledParamsCount > 0 && <span className="pman-tab-badge">{enabledParamsCount}</span>}
				</button>
				<button
					type="button"
					className={`pman-tab-item ${activeTab === "headers" ? "active" : ""}`}
					onClick={() => setActiveTab("headers")}
				>
					Headers
					{enabledHeadersCount > 0 && <span className="pman-tab-badge">{enabledHeadersCount}</span>}
				</button>
				<button
					type="button"
					className={`pman-tab-item ${activeTab === "body" ? "active" : ""}`}
					onClick={() => setActiveTab("body")}
				>
					Body
					{hasBody && (
						<span
							style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--blue)", display: "inline-block" }}
						/>
					)}
				</button>
				<button
					type="button"
					className={`pman-tab-item ${activeTab === "auth" ? "active" : ""}`}
					onClick={() => setActiveTab("auth")}
				>
					Auth
				</button>
				<button
					type="button"
					className={`pman-tab-item ${activeTab === "checks" ? "active" : ""}`}
					onClick={() => setActiveTab("checks")}
				>
					Checks
					{enabledChecksCount > 0 && <span className="pman-tab-badge">{enabledChecksCount}</span>}
				</button>
			</div>

			{/* Tab Panes */}
			<div style={{ flex: 1, paddingTop: "4px" }}>
				{activeTab === "params" && (
					<KeyValueTable
						rows={activeRequest.queryParams || []}
						onChange={(queryParams) => updateField("queryParams", queryParams)}
						keyPlaceholder="Parameter Key"
						valuePlaceholder="Value (or {{var}})"
						showDescription
					/>
				)}

				{activeTab === "headers" && (
					<KeyValueTable
						rows={activeRequest.headers || []}
						onChange={(headers) => updateField("headers", headers)}
						keyPlaceholder="Header Name (e.g. Content-Type)"
						valuePlaceholder="Value"
						showDescription
					/>
				)}

				{activeTab === "body" && (
					<BodyEditor
						body={activeRequest.body || { mode: "none", raw: "", urlencoded: [] }}
						onChange={(body) => updateField("body", body)}
					/>
				)}

				{activeTab === "auth" && (
					<AuthEditor
						auth={activeRequest.targetAuth || { type: "inherit" }}
						onChange={(targetAuth) => updateField("targetAuth", targetAuth)}
						isCollection={false}
					/>
				)}

				{activeTab === "checks" && (
					<ChecksEditor checks={activeRequest.checks || []} onChange={(checks) => updateField("checks", checks)} />
				)}
			</div>
		</div>
	);
}
