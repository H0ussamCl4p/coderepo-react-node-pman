import { useState } from "react";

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
				<span style={{ color: "#e57373", fontWeight: "600" }}>{String(value)}</span>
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

	return (
		<div style={{ paddingLeft: keyName ? "14px" : "0" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
				<button
					type="button"
					onClick={() => setCollapsed(!collapsed)}
					style={{
						border: 0,
						background: "transparent",
						color: "var(--muted)",
						fontSize: "10px",
						padding: "0 2px",
						cursor: "pointer",
						width: "14px",
						display: "inline-block",
						textAlign: "center",
					}}
					title={collapsed ? "Expand" : "Collapse"}
				>
					{collapsed ? "▶" : "▼"}
				</button>
				{keyName && <span style={{ color: "var(--blue)" }}>"{keyName}": </span>}
				<span>{isArray ? "[" : "{"}</span>
				{collapsed && (
					<span
						onClick={() => setCollapsed(false)}
						style={{ color: "var(--muted)", cursor: "pointer", fontSize: "11px", padding: "0 4px" }}
					>
						...{keys.length} items...
					</span>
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
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(rawString || JSON.stringify(data, null, 2));
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
			<div style={{ position: "absolute", top: "8px", right: "12px", zIndex: 10 }}>
				<button
					type="button"
					onClick={handleCopy}
					style={{
						padding: "4px 10px",
						borderRadius: "6px",
						border: "1px solid var(--border)",
						background: "var(--surface)",
						color: "var(--ink)",
						fontSize: "11px",
						fontWeight: "500",
					}}
				>
					{copied ? "✓ Copied" : "Copy JSON"}
				</button>
			</div>
			<div className="pman-code-viewer" style={{ flex: 1 }}>
				<JsonNode value={data} isLast={true} />
			</div>
		</div>
	);
}
