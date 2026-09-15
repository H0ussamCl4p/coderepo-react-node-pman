import { useState } from "react";
import { KeyValueTable } from "./KeyValueTable.jsx";

export function BodyEditor({ body = { mode: "none", raw: "", urlencoded: [] }, onChange }) {
	const [jsonError, setJsonError] = useState(null);

	const setMode = (mode) => {
		onChange({ ...body, mode });
	};

	const handleRawChange = (raw) => {
		onChange({ ...body, raw });
		if (body.mode === "json") {
			try {
				if (raw.trim()) JSON.parse(raw);
				setJsonError(null);
			} catch (err) {
				setJsonError(err.message);
			}
		}
	};

	const beautifyJson = () => {
		try {
			if (!body.raw?.trim()) return;
			const parsed = JSON.parse(body.raw);
			const pretty = JSON.stringify(parsed, null, 2);
			onChange({ ...body, raw: pretty });
			setJsonError(null);
		} catch (err) {
			setJsonError("Cannot format invalid JSON.");
		}
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "13px" }}>
				<span style={{ color: "var(--muted)", fontWeight: "500" }}>Body type:</span>
				{["none", "json", "urlencoded", "raw"].map((m) => (
					<label key={m} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
						<input
							type="radio"
							name="body-mode"
							value={m}
							checked={body.mode === m}
							onChange={() => setMode(m)}
							style={{ accentColor: "var(--blue)" }}
						/>
						<span
							style={{
								textTransform: m === "json" ? "uppercase" : "capitalize",
								color: body.mode === m ? "var(--ink-strong)" : "var(--muted)",
							}}
						>
							{m === "urlencoded" ? "x-www-form-urlencoded" : m}
						</span>
					</label>
				))}
			</div>

			{body.mode === "none" && (
				<div style={{ padding: "32px 0", textAlign: "center", color: "var(--muted)", fontSize: "13px" }}>
					This request does not send a body payload.
				</div>
			)}

			{body.mode === "json" && (
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
						<button
							type="button"
							onClick={beautifyJson}
							style={{
								padding: "4px 10px",
								borderRadius: "4px",
								border: "1px solid var(--border)",
								background: "var(--field)",
								color: "var(--ink)",
								fontSize: "12px",
								fontWeight: "500",
							}}
						>
							Format JSON
						</button>
						{jsonError ? (
							<span style={{ color: "var(--danger)", fontSize: "12px" }}>⚠️ Invalid JSON: {jsonError}</span>
						) : body.raw?.trim() ? (
							<span style={{ color: "var(--success)", fontSize: "12px" }}>✓ Valid JSON</span>
						) : null}
					</div>
					<textarea
						value={body.raw || ""}
						onChange={(e) => handleRawChange(e.target.value)}
						placeholder='{\n  "key": "value"\n}'
						rows={8}
						style={{
							width: "100%",
							padding: "10px 12px",
							fontFamily: "monospace",
							fontSize: "13px",
							lineHeight: "1.4",
							background: "var(--field)",
							color: "var(--ink-strong)",
							border: `1px solid ${jsonError ? "var(--danger)" : "var(--border)"}`,
							borderRadius: "6px",
							resize: "vertical",
						}}
					/>
				</div>
			)}

			{body.mode === "urlencoded" && (
				<KeyValueTable
					rows={body.urlencoded || []}
					onChange={(urlencoded) => onChange({ ...body, urlencoded })}
					keyPlaceholder="Field Name"
					valuePlaceholder="Field Value"
				/>
			)}

			{body.mode === "raw" && (
				<textarea
					value={body.raw || ""}
					onChange={(e) => handleRawChange(e.target.value)}
					placeholder="Enter raw text body..."
					rows={8}
					style={{
						width: "100%",
						padding: "10px 12px",
						fontFamily: "monospace",
						fontSize: "13px",
						background: "var(--field)",
						color: "var(--ink-strong)",
						border: "1px solid var(--border)",
						borderRadius: "6px",
						resize: "vertical",
					}}
				/>
			)}
		</div>
	);
}
