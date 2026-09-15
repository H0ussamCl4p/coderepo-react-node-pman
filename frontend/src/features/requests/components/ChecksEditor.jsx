export function ChecksEditor({ checks = [], onChange }) {
	const updateCheck = (index, field, val) => {
		const next = [...checks];
		next[index] = { ...next[index], [field]: val };
		onChange(next);
	};

	const removeCheck = (index) => {
		const next = checks.filter((_, i) => i !== index);
		onChange(next);
	};

	const addCheck = (type = "statusCode") => {
		let newCheck = {
			type,
			property: "",
			expectedValue: type === "statusCode" ? "200" : type === "maxLatency" ? "500" : "true",
			enabled: true,
		};
		if (type === "jsonBodyKey") {
			newCheck.property = "success";
		}
		onChange([...checks, newCheck]);
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<span style={{ fontSize: "13px", color: "var(--muted)" }}>
					Assert conditions on the response. Evaluated automatically on Send and Collection Runner.
				</span>
				<div style={{ display: "flex", gap: "8px" }}>
					<button
						type="button"
						onClick={() => addCheck("statusCode")}
						style={{
							padding: "4px 10px",
							borderRadius: "6px",
							border: "1px solid var(--border)",
							background: "var(--field)",
							color: "var(--ink)",
							fontSize: "12px",
						}}
					>
						+ Status Check
					</button>
					<button
						type="button"
						onClick={() => addCheck("maxLatency")}
						style={{
							padding: "4px 10px",
							borderRadius: "6px",
							border: "1px solid var(--border)",
							background: "var(--field)",
							color: "var(--ink)",
							fontSize: "12px",
						}}
					>
						+ Latency Check
					</button>
					<button
						type="button"
						onClick={() => addCheck("jsonBodyKey")}
						style={{
							padding: "4px 10px",
							borderRadius: "6px",
							border: "1px solid var(--border)",
							background: "var(--field)",
							color: "var(--ink)",
							fontSize: "12px",
						}}
					>
						+ JSON Body Check
					</button>
				</div>
			</div>

			<table className="kv-table">
				<thead>
					<tr>
						<th style={{ width: "32px", textAlign: "center" }}>✓</th>
						<th style={{ width: "25%" }}>Check Type</th>
						<th style={{ width: "35%" }}>Property / Target</th>
						<th>Expected Value</th>
						<th style={{ width: "36px" }}></th>
					</tr>
				</thead>
				<tbody>
					{checks.length === 0 ? (
						<tr>
							<td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: "16px" }}>
								No assertion checks configured. Add a check above to validate responses.
							</td>
						</tr>
					) : (
						checks.map((check, index) => (
							<tr key={index}>
								<td style={{ textAlign: "center" }}>
									<input
										type="checkbox"
										className="kv-checkbox"
										checked={check.enabled !== false}
										onChange={(e) => updateCheck(index, "enabled", e.target.checked)}
									/>
								</td>
								<td>
									<select
										className="pman-method-select"
										style={{ width: "100%", height: "32px", fontSize: "12px" }}
										value={check.type}
										onChange={(e) => updateCheck(index, "type", e.target.value)}
									>
										<option value="statusCode">Status Code Equals</option>
										<option value="maxLatency">Response Time Under (ms)</option>
										<option value="jsonBodyKey">JSON Body Key Equals</option>
									</select>
								</td>
								<td>
									{check.type === "jsonBodyKey" ? (
										<input
											type="text"
											className="kv-input"
											placeholder="e.g. data.items[0].id or success"
											value={check.property || ""}
											onChange={(e) => updateCheck(index, "property", e.target.value)}
										/>
									) : (
										<span style={{ fontSize: "12px", color: "var(--muted)", paddingLeft: "6px" }}>
											{check.type === "statusCode" ? "HTTP Status" : "Elapsed Latency (ms)"}
										</span>
									)}
								</td>
								<td>
									<input
										type="text"
										className="kv-input"
										placeholder={
											check.type === "statusCode" ? "200" : check.type === "maxLatency" ? "500" : "expected value"
										}
										value={check.expectedValue || ""}
										onChange={(e) => updateCheck(index, "expectedValue", e.target.value)}
									/>
								</td>
								<td style={{ textAlign: "center" }}>
									<button type="button" className="kv-action-btn" onClick={() => removeCheck(index)} title="Remove check">
										✕
									</button>
								</td>
							</tr>
						))
					)}
				</tbody>
			</table>
		</div>
	);
}
