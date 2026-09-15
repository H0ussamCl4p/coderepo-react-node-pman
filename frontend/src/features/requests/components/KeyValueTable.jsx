import { useState } from "react";

export function KeyValueTable({ rows = [], onChange, keyPlaceholder = "Key", valuePlaceholder = "Value", showDescription = false }) {
	const updateRow = (index, field, val) => {
		const next = [...rows];
		next[index] = { ...next[index], [field]: val };
		onChange(next);
	};

	const removeRow = (index) => {
		const next = rows.filter((_, i) => i !== index);
		onChange(next);
	};

	const addRow = () => {
		onChange([...rows, { key: "", value: "", enabled: true, description: "" }]);
	};

	return (
		<div style={{ width: "100%" }}>
			<table className="kv-table">
				<thead>
					<tr>
						<th style={{ width: "32px", textAlign: "center" }}>✓</th>
						<th style={{ width: "35%" }}>{keyPlaceholder}</th>
						<th>{valuePlaceholder}</th>
						{showDescription && <th style={{ width: "25%" }}>Description</th>}
						<th style={{ width: "36px" }}></th>
					</tr>
				</thead>
				<tbody>
					{rows.length === 0 ? (
						<tr>
							<td colSpan={showDescription ? 5 : 4} style={{ textAlign: "center", color: "var(--muted)", padding: "12px" }}>
								No rows configured. Click "Add Row" below.
							</td>
						</tr>
					) : (
						rows.map((row, index) => (
							<tr key={index}>
								<td style={{ textAlign: "center" }}>
									<input
										type="checkbox"
										className="kv-checkbox"
										checked={row.enabled !== false}
										onChange={(e) => updateRow(index, "enabled", e.target.checked)}
										title="Enable/disable row"
									/>
								</td>
								<td>
									<input
										type="text"
										className="kv-input"
										placeholder={keyPlaceholder}
										value={row.key || ""}
										onChange={(e) => updateRow(index, "key", e.target.value)}
									/>
								</td>
								<td>
									<input
										type="text"
										className="kv-input"
										placeholder={valuePlaceholder}
										value={row.value || ""}
										onChange={(e) => updateRow(index, "value", e.target.value)}
									/>
								</td>
								{showDescription && (
									<td>
										<input
											type="text"
											className="kv-input"
											placeholder="Description"
											value={row.description || ""}
											onChange={(e) => updateRow(index, "description", e.target.value)}
										/>
									</td>
								)}
								<td style={{ textAlign: "center" }}>
									<button type="button" className="kv-action-btn" onClick={() => removeRow(index)} title="Remove row">
										✕
									</button>
								</td>
							</tr>
						))
					)}
				</tbody>
			</table>
			<button
				type="button"
				onClick={addRow}
				style={{
					padding: "6px 12px",
					borderRadius: "6px",
					border: "1px dashed var(--border)",
					background: "transparent",
					color: "var(--blue)",
					fontSize: "12px",
					fontWeight: "500",
					display: "inline-flex",
					alignItems: "center",
					gap: "4px",
				}}
			>
				+ Add Row
			</button>
		</div>
	);
}
