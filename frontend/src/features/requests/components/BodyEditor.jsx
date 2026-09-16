import { useId } from "react";
import { KeyValueTable } from "./KeyValueTable.jsx";

const BODY_MODES = ["none", "json", "urlencoded", "raw"];

function getJsonError(raw) {
	if (!raw.trim()) return null;
	try {
		JSON.parse(raw);
		return null;
	} catch (err) {
		return err.message;
	}
}

export function BodyEditor({ body = { mode: "none", raw: "", urlencoded: [] }, onChange }) {
	const uid = useId();
	const jsonInputId = `${uid}-json`;
	const jsonStatusId = `${uid}-json-status`;
	const rawInputId = `${uid}-raw`;
	const modeLabelId = `${uid}-mode-label`;

	const raw = body.raw || "";
	const jsonError = body.mode === "json" ? getJsonError(raw) : null;
	const canFormatJson = body.mode === "json" && raw.trim() !== "" && !jsonError;

	const setMode = (mode) => {
		onChange({ ...body, mode });
	};

	const handleRawChange = (value) => {
		onChange({ ...body, raw: value });
	};

	const beautifyJson = () => {
		if (!canFormatJson) return;
		onChange({ ...body, raw: JSON.stringify(JSON.parse(raw), null, 2) });
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div
				role="radiogroup"
				aria-labelledby={modeLabelId}
				style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "13px" }}
			>
				<span id={modeLabelId} style={{ color: "var(--muted)", fontWeight: "500" }}>
					Body type:
				</span>
				{BODY_MODES.map((m) => (
					<label key={m} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
						<input
							type="radio"
							name={`${uid}-body-mode`}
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
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
						<button
							type="button"
							onClick={beautifyJson}
							disabled={!canFormatJson}
							title={
								raw.trim() === ""
									? "Enter JSON before formatting"
									: jsonError
										? "Fix the JSON syntax before formatting"
										: "Reindent the JSON body"
							}
							style={{
								padding: "4px 10px",
								borderRadius: "4px",
								border: "1px solid var(--border)",
								background: "var(--field)",
								color: "var(--ink)",
								fontSize: "12px",
								fontWeight: "500",
								opacity: canFormatJson ? 1 : 0.5,
								cursor: canFormatJson ? "pointer" : "not-allowed",
							}}
						>
							Format JSON
						</button>
						<span
							id={jsonStatusId}
							style={{
								fontSize: "12px",
								textAlign: "right",
								color: jsonError ? "var(--danger)" : raw.trim() ? "var(--success)" : "var(--muted)",
							}}
						>
							{jsonError
								? `Invalid JSON: ${jsonError}`
								: raw.trim()
									? "Valid JSON"
									: "Body is empty. Paste or type a JSON payload."}
						</span>
					</div>
					<textarea
						id={jsonInputId}
						value={raw}
						onChange={(e) => handleRawChange(e.target.value)}
						placeholder={'{\n  "key": "value"\n}'}
						rows={8}
						aria-label="JSON request body"
						aria-invalid={jsonError ? "true" : "false"}
						aria-describedby={jsonStatusId}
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
					rowLabel="form field"
					tableLabel="Form URL encoded body fields"
				/>
			)}

			{body.mode === "raw" && (
				<textarea
					id={rawInputId}
					value={raw}
					onChange={(e) => handleRawChange(e.target.value)}
					placeholder="Enter raw text body..."
					rows={8}
					aria-label="Raw request body"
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
