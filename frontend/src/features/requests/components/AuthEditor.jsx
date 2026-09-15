export function AuthEditor({ auth = { type: "inherit" }, onChange, isCollection = false }) {
	const types = isCollection ? ["none", "bearer", "basic", "apiKey"] : ["inherit", "none", "bearer", "basic", "apiKey"];

	const setType = (type) => {
		onChange({ ...auth, type });
	};

	const updateField = (field, val) => {
		onChange({ ...auth, [field]: val });
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "560px" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
				<label style={{ color: "var(--muted)", fontSize: "13px", fontWeight: "500" }}>Auth Type:</label>
				<select
					value={auth.type || (isCollection ? "none" : "inherit")}
					onChange={(e) => setType(e.target.value)}
					className="pman-method-select"
					style={{ width: "160px", height: "36px", textTransform: "capitalize" }}
				>
					{types.map((t) => (
						<option key={t} value={t}>
							{t === "inherit"
								? "Inherit from parent"
								: t === "none"
									? "No Auth"
									: t === "bearer"
										? "Bearer Token"
										: t === "basic"
											? "Basic Auth"
											: "API Key"}
						</option>
					))}
				</select>
			</div>

			{auth.type === "inherit" && !isCollection && (
				<div
					style={{
						padding: "14px 16px",
						borderRadius: "8px",
						background: "var(--field)",
						border: "1px solid var(--border)",
						fontSize: "13px",
						color: "var(--muted)",
					}}
				>
					ℹ️ This request automatically inherits target authentication settings from its parent Collection.
				</div>
			)}

			{auth.type === "none" && (
				<div
					style={{
						padding: "14px 16px",
						borderRadius: "8px",
						background: "var(--field)",
						border: "1px solid var(--border)",
						fontSize: "13px",
						color: "var(--muted)",
					}}
				>
					No target authentication credentials will be added to this outbound request.
				</div>
			)}

			{auth.type === "bearer" && (
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Bearer Token</label>
					<input
						type="text"
						className="pman-url-input"
						style={{ height: "38px" }}
						placeholder="e.g. {{demoToken}} or your_bearer_token"
						value={auth.bearerToken || ""}
						onChange={(e) => updateField("bearerToken", e.target.value)}
					/>
					<small style={{ color: "var(--faint)", fontSize: "11px" }}>
						The authorization header will be automatically formatted as: <code>Bearer &lt;token&gt;</code>.
					</small>
				</div>
			)}

			{auth.type === "basic" && (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Username</label>
						<input
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="Username or {{user}}"
							value={auth.basicUsername || ""}
							onChange={(e) => updateField("basicUsername", e.target.value)}
						/>
					</div>
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Password</label>
						<input
							type="password"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="Password or {{pass}}"
							value={auth.basicPassword || ""}
							onChange={(e) => updateField("basicPassword", e.target.value)}
						/>
					</div>
				</div>
			)}

			{auth.type === "apiKey" && (
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Key Name</label>
							<input
								type="text"
								className="pman-url-input"
								style={{ height: "38px" }}
								placeholder="e.g. X-API-Key or apiKey"
								value={auth.apiKeyKey || ""}
								onChange={(e) => updateField("apiKeyKey", e.target.value)}
							/>
						</div>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Key Value</label>
							<input
								type="text"
								className="pman-url-input"
								style={{ height: "38px" }}
								placeholder="e.g. {{apiKey}}"
								value={auth.apiKeyValue || ""}
								onChange={(e) => updateField("apiKeyValue", e.target.value)}
							/>
						</div>
					</div>
					<div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "13px" }}>
						<span style={{ color: "var(--muted)", fontWeight: "500" }}>Add to:</span>
						<label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
							<input
								type="radio"
								name="apiKeyAddTo"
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
								name="apiKeyAddTo"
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
