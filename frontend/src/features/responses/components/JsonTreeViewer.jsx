import { useState } from "react";

const TOGGLE_BUTTON_STYLE = {
	border: 0,
	background: "transparent",
	color: "var(--muted)",
	fontSize: "10px",
	padding: "0 2px",
	cursor: "pointer",
	width: "14px",
	display: "inline-block",
	textAlign: "center",
};

const SUMMARY_BUTTON_STYLE = {
	border: 0,
	background: "transparent",
	color: "var(--muted)",
	cursor: "pointer",
	fontSize: "11px",
	padding: "0 4px",
	fontFamily: "inherit",
};

function JsonNode({ keyName, value, isLast = true }) {
	const [collapsed, setCollapsed] = useState(false);

	if (value === null) {
		return (
			<div>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span style={{ color: "var(--muted)", fontStyle: "italic" }}>null</span>
				{!isLast && ","}
			</div>
		);
	}

	if (typeof value === "boolean") {
		return (
			<div>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span style={{ color: "var(--danger)", fontWeight: "600" }}>{String(value)}</span>
				{!isLast && ","}
			</div>
		);
	}

	if (typeof value === "number") {
		return (
			<div>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span style={{ color: "var(--warning)" }}>{value}</span>
				{!isLast && ","}
			</div>
		);
	}

	if (typeof value === "string") {
		return (
			<div>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span style={{ color: "var(--success)" }}>"{value}"</span>
				{!isLast && ","}
			</div>
		);
	}

	const isArray = Array.isArray(value);
	const keys = Object.keys(value);
	const isEmpty = keys.length === 0;

	if (isEmpty) {
		return (
			<div>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span>{isArray ? "[]" : "{}"}</span>
				{!isLast && ","}
			</div>
		);
	}

	const nodeName = keyName ? `"${keyName}"` : isArray ? "array" : "object";
	const toggleLabel = `${collapsed ? "Expand" : "Collapse"} ${nodeName} with ${keys.length} ${keys.length === 1 ? "item" : "items"}`;

	return (
		<div style={{ paddingLeft: keyName ? "14px" : "0" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
				<button
					type="button"
					onClick={() => setCollapsed(!collapsed)}
					style={TOGGLE_BUTTON_STYLE}
					aria-expanded={!collapsed}
					aria-label={toggleLabel}
					title={collapsed ? "Expand" : "Collapse"}
				>
					<span aria-hidden="true">{collapsed ? "▶" : "▼"}</span>
				</button>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span>{isArray ? "[" : "{"}</span>
				{collapsed && (
					<button type="button" onClick={() => setCollapsed(false)} style={SUMMARY_BUTTON_STYLE} aria-label={toggleLabel}>
						...{keys.length} items...
					</button>
				)}
				{collapsed && <span>{isArray ? "]" : "}"}</span>}
				{collapsed && !isLast && ","}
			</div>

			{!collapsed && (
				<div style={{ paddingLeft: "16px", borderLeft: "1px dashed var(--divider)", marginLeft: "6px" }}>
					{keys.map((k, i) => (
						<JsonNode key={k} keyName={isArray ? null : k} value={value[k]} isLast={i === keys.length - 1} />
					))}
				</div>
			)}

			{!collapsed && (
				<div>
					<span>{isArray ? "]" : "}"}</span>
					{!isLast && ","}
				</div>
			)}
		</div>
	);
}

export function JsonTreeViewer({ data, rawString }) {
	const [copyState, setCopyState] = useState("idle");

	const handleCopy = async () => {
		const text = rawString || JSON.stringify(data, null, 2);
		try {
			await navigator.clipboard.writeText(text);
			setCopyState("copied");
		} catch {
			setCopyState("error");
		}
		setTimeout(() => setCopyState("idle"), 2000);
	};

	const copyText = copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy JSON";

	return (
		<div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
			<div style={{ position: "absolute", top: "8px", right: "12px", zIndex: 10 }}>
				<button
					type="button"
					onClick={handleCopy}
					aria-label={
						copyState === "copied"
							? "Response JSON copied to clipboard"
							: copyState === "error"
								? "Copy failed, clipboard is unavailable"
								: "Copy response JSON to clipboard"
					}
					style={{
						padding: "4px 10px",
						borderRadius: "6px",
						border: `1px solid ${copyState === "error" ? "var(--danger)" : "var(--border)"}`,
						background: "var(--surface)",
						color: copyState === "error" ? "var(--danger)" : copyState === "copied" ? "var(--success)" : "var(--ink)",
						fontSize: "11px",
						fontWeight: "500",
					}}
				>
					{copyText}
				</button>
			</div>
			<div className="pman-code-viewer" style={{ flex: 1 }}>
				<JsonNode value={data} isLast={true} />
			</div>
		</div>
	);
}
