export function KeyValueTable({
	rows = [],
	onChange,
	keyPlaceholder = "Key",
	valuePlaceholder = "Value",
	showDescription = false,
	rowLabel = "row",
	tableLabel = "Key and value rows",
}) {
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

	const describeRow = (row, index) => (row.key ? `${rowLabel} ${index + 1}, ${row.key}` : `${rowLabel} ${index + 1}`);

	return (
		<div style={{ width: "100%" }}>
			<table className="kv-table" aria-label={tableLabel}>
				<thead>
					<tr>
						<th scope="col" style={{ width: "32px", textAlign: "center" }}>
							<span aria-hidden="true">✓</span>
							<span className="sr-only">Enabled</span>
						</th>
						<th scope="col" style={{ width: "35%" }}>
							{keyPlaceholder}
						</th>
						<th scope="col">{valuePlaceholder}</th>
						{showDescription && (
							<th scope="col" style={{ width: "25%" }}>
								Description
							</th>
						)}
						<th scope="col" style={{ width: "36px" }}>
							<span className="sr-only">Actions</span>
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.length === 0 ? (
						<tr>
							<td colSpan={showDescription ? 5 : 4} style={{ textAlign: "center", color: "var(--muted)", padding: "12px" }}>
								No rows configured yet. Use the Add {rowLabel} button below to create one.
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
										aria-label={`Include ${describeRow(row, index)} in the request`}
										title="Enable or disable this row"
									/>
								</td>
								<td>
									<input
										type="text"
										className="kv-input"
										placeholder={keyPlaceholder}
										value={row.key || ""}
										onChange={(e) => updateRow(index, "key", e.target.value)}
										aria-label={`${keyPlaceholder}, ${rowLabel} ${index + 1}`}
									/>
								</td>
								<td>
									<input
										type="text"
										className="kv-input"
										placeholder={valuePlaceholder}
										value={row.value || ""}
										onChange={(e) => updateRow(index, "value", e.target.value)}
										aria-label={`${valuePlaceholder}, ${rowLabel} ${index + 1}`}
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
											aria-label={`Description, ${rowLabel} ${index + 1}`}
										/>
									</td>
								)}
								<td style={{ textAlign: "center" }}>
									<button
										type="button"
										className="kv-action-btn"
										onClick={() => removeRow(index)}
										aria-label={`Remove ${describeRow(row, index)}`}
										title={`Remove ${rowLabel}`}
									>
										<span aria-hidden="true">✕</span>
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
				aria-label={`Add ${rowLabel}`}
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
				<span aria-hidden="true">+</span> Add {rowLabel}
			</button>
		</div>
	);
}
