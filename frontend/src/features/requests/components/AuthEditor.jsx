import { useId } from "react";

const TYPE_LABELS = {
	inherit: "Inherit from parent",
	none: "No Auth",
	bearer: "Bearer Token",
	basic: "Basic Auth",
	apiKey: "API Key",
};

const FIELD_LABEL_STYLE = { fontSize: "12px", color: "var(--muted)", fontWeight: "500" };

const NOTICE_STYLE = {
	padding: "14px 16px",
	borderRadius: "8px",
	background: "var(--field)",
	border: "1px solid var(--border)",
	fontSize: "13px",
	color: "var(--muted)",
};

export function AuthEditor({ auth = { type: "inherit" }, onChange, isCollection = false }) {
	const uid = useId();
	const types = isCollection ? ["none", "bearer", "basic", "apiKey"] : ["inherit", "none", "bearer", "basic", "apiKey"];
	const activeType = auth.type || (isCollection ? "none" : "inherit");

	const setType = (type) => {
		onChange({ ...auth, type });
	};

	const updateField = (field, val) => {
		onChange({ ...auth, [field]: val });
	};

	const bearerToken = auth.bearerToken || "";
	const apiKeyKey = auth.apiKeyKey || "";
	const apiKeyValue = auth.apiKeyValue || "";

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "560px" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
				<label htmlFor={`${uid}-type`} style={{ color: "var(--muted)", fontSize: "13px", fontWeight: "500" }}>
					Auth Type:
				</label>
				<select
					id={`${uid}-type`}
					value={activeType}
					onChange={(e) => setType(e.target.value)}
					className="pman-method-select"
					style={{ width: "160px", height: "36px", textTransform: "capitalize" }}
				>
					{types.map((t) => (
						<option key={t} value={t}>
							{TYPE_LABELS[t]}
						</option>
					))}
				</select>
			</div>

			{activeType === "inherit" && !isCollection && (
				<p style={{ ...NOTICE_STYLE, margin: 0 }}>
					This request automatically inherits target authentication settings from its parent Collection.
				</p>
			)}

			{activeType === "none" && (
				<p style={{ ...NOTICE_STYLE, margin: 0 }}>No target authentication credentials will be added to this outbound request.</p>
			)}

			{activeType === "bearer" && (
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<label htmlFor={`${uid}-bearer`} style={FIELD_LABEL_STYLE}>
						Bearer Token
					</label>
					<input
						id={`${uid}-bearer`}
						type="text"
						className="pman-url-input"
						style={{ height: "38px" }}
						placeholder="e.g. {{demoToken}} or your_bearer_token"
						value={bearerToken}
						onChange={(e) => updateField("bearerToken", e.target.value)}
						aria-describedby={`${uid}-bearer-hint`}
					/>
					<small id={`${uid}-bearer-hint`} style={{ color: bearerToken ? "var(--faint)" : "var(--muted)", fontSize: "11px" }}>
						{bearerToken
							? "The authorization header will be formatted as: Bearer <token>."
							: "Add a token, otherwise no Authorization header is sent."}
					</small>
				</div>
			)}

			{activeType === "basic" && (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={`${uid}-basic-user`} style={FIELD_LABEL_STYLE}>
							Username
						</label>
						<input
							id={`${uid}-basic-user`}
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="Username or {{user}}"
							value={auth.basicUsername || ""}
							onChange={(e) => updateField("basicUsername", e.target.value)}
							autoComplete="off"
						/>
					</div>
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={`${uid}-basic-pass`} style={FIELD_LABEL_STYLE}>
							Password
						</label>
						<input
							id={`${uid}-basic-pass`}
							type="password"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="Password or {{pass}}"
							value={auth.basicPassword || ""}
							onChange={(e) => updateField("basicPassword", e.target.value)}
							autoComplete="off"
						/>
					</div>
				</div>
			)}

			{activeType === "apiKey" && (
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							<label htmlFor={`${uid}-apikey-name`} style={FIELD_LABEL_STYLE}>
								Key Name
							</label>
							<input
								id={`${uid}-apikey-name`}
								type="text"
								className="pman-url-input"
								style={{ height: "38px" }}
								placeholder="e.g. X-API-Key or apiKey"
								value={apiKeyKey}
								onChange={(e) => updateField("apiKeyKey", e.target.value)}
								aria-describedby={apiKeyKey.trim() ? undefined : `${uid}-apikey-hint`}
							/>
						</div>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							<label htmlFor={`${uid}-apikey-value`} style={FIELD_LABEL_STYLE}>
								Key Value
							</label>
							<input
								id={`${uid}-apikey-value`}
								type="text"
								className="pman-url-input"
								style={{ height: "38px" }}
								placeholder="e.g. {{apiKey}}"
								value={apiKeyValue}
								onChange={(e) => updateField("apiKeyValue", e.target.value)}
								aria-describedby={apiKeyKey.trim() ? undefined : `${uid}-apikey-hint`}
							/>
						</div>
					</div>
					{!apiKeyKey.trim() && (
						<small id={`${uid}-apikey-hint`} style={{ color: "var(--muted)", fontSize: "11px" }}>
							Enter a key name, otherwise the API key is not attached to the request.
						</small>
					)}
					<div
						role="radiogroup"
						aria-labelledby={`${uid}-apikey-target`}
						style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "13px" }}
					>
						<span id={`${uid}-apikey-target`} style={{ color: "var(--muted)", fontWeight: "500" }}>
							Add to:
						</span>
						<label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
							<input
								type="radio"
								name={`${uid}-apiKeyAddTo`}
								value="header"
								checked={(auth.apiKeyAddTo || "header") === "header"}
								onChange={() => updateField("apiKeyAddTo", "header")}
								style={{ accentColor: "var(--blue)" }}
							/>
							Header
						</label>
						<label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
							<input
								type="radio"
								name={`${uid}-apiKeyAddTo`}
								value="query"
								checked={auth.apiKeyAddTo === "query"}
								onChange={() => updateField("apiKeyAddTo", "query")}
								style={{ accentColor: "var(--blue)" }}
							/>
							Query Params
						</label>
					</div>
				</div>
			)}
		</div>
	);
}
