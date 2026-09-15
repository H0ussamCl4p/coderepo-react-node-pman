import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog.jsx";

export function EnvironmentModal({ isOpen, onClose, environments = [], onCreateEnvironment, onUpdateEnvironment, onDeleteEnvironment }) {
	const headingId = `env-modal-${useId().replace(/:/g, "")}`;
	const [selectedEnvId, setSelectedEnvId] = useState(null);
	const [name, setName] = useState("");
	const [isDefault, setIsDefault] = useState(false);
	const [variables, setVariables] = useState([]);
	const [isNew, setIsNew] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const [deleteConfirm, setDeleteConfirm] = useState(null);

	useEffect(() => {
		if (environments.length > 0 && !selectedEnvId && !isNew) {
			selectEnvironment(environments[0]);
		} else if (environments.length === 0) {
			startNew();
		}
	}, [environments, isOpen]);

	if (!isOpen) return null;

	function selectEnvironment(env) {
		setSelectedEnvId(env._id);
		setName(env.name || "");
		setIsDefault(Boolean(env.isDefault));
		setVariables(Array.isArray(env.variables) ? env.variables : []);
		setIsNew(false);
		setError(null);
	}

	function startNew() {
		setSelectedEnvId(null);
		setName("New Environment");
		setIsDefault(false);
		setVariables([{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true, isSecret: false }]);
		setIsNew(true);
		setError(null);
	}

	const updateVariable = (index, field, val) => {
		const next = [...variables];
		next[index] = { ...next[index], [field]: val };
		setVariables(next);
	};

	const removeVariable = (index) => {
		setVariables(variables.filter((_, i) => i !== index));
	};

	const addVariable = () => {
		setVariables([...variables, { key: "", value: "", enabled: true, isSecret: false }]);
	};

	const handleSave = async () => {
		if (!name.trim()) {
			setError("Environment name is required.");
			return;
		}
		try {
			setSaving(true);
			setError(null);
			const cleanVars = variables.filter((v) => v && v.key?.trim());
			if (isNew) {
				const created = await onCreateEnvironment({
					name: name.trim(),
					isDefault,
					variables: cleanVars,
				});
				selectEnvironment(created);
			} else {
				const updated = await onUpdateEnvironment(selectedEnvId, {
					name: name.trim(),
					isDefault,
					variables: cleanVars,
				});
				selectEnvironment(updated);
			}
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteClick = () => {
		if (!selectedEnvId) return;
		setDeleteConfirm({
			title: "Delete Environment",
			message: `Delete environment "${name}"?`,
			confirmLabel: "Delete",
			onConfirm: async () => {
				try {
					setSaving(true);
					await onDeleteEnvironment(selectedEnvId);
					const remaining = environments.filter((e) => String(e._id) !== String(selectedEnvId));
					if (remaining.length > 0) {
						selectEnvironment(remaining[0]);
					} else {
						startNew();
					}
					setDeleteConfirm(null);
				} catch (err) {
					setDeleteConfirm((prev) => (prev ? { ...prev, error: err.message } : null));
				} finally {
					setSaving(false);
				}
			},
			onCancel: () => setDeleteConfirm(null),
		});
	};

	return (
		<>
			<Modal className="pman-modal pman-modal-lg" labelledBy={headingId} onClose={onClose}>
				<div className="pman-modal-header">
					<h2 id={headingId}>Manage Environments</h2>
					<button type="button" className="icon-button" onClick={onClose}>
						✕
					</button>
				</div>

				<div style={{ display: "grid", gridTemplateColumns: "220px 1fr", flex: 1, overflow: "hidden" }}>
					{/* Left: Environment List */}
					<div
						style={{
							borderRight: "1px solid var(--border)",
							display: "flex",
							flexDirection: "column",
							background: "var(--surface-muted)",
						}}
					>
						<div style={{ padding: "10px", borderBottom: "1px solid var(--border)" }}>
							<button
								type="button"
								onClick={startNew}
								style={{
									width: "100%",
									padding: "8px 12px",
									borderRadius: "6px",
									border: "1px dashed var(--blue)",
									background: "transparent",
									color: "var(--blue)",
									fontSize: "13px",
									fontWeight: "500",
									cursor: "pointer",
								}}
							>
								+ New Environment
							</button>
						</div>
						<div style={{ flex: 1, overflowY: "auto", padding: "6px" }}>
							{environments.map((env) => (
								<button
									key={env._id}
									type="button"
									onClick={() => selectEnvironment(env)}
									style={{
										width: "100%",
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										padding: "8px 12px",
										margin: "2px 0",
										border: 0,
										borderRadius: "6px",
										background: String(selectedEnvId) === String(env._id) ? "var(--accent-tint)" : "transparent",
										color: String(selectedEnvId) === String(env._id) ? "var(--accent-ink)" : "var(--ink)",
										fontSize: "13px",
										fontWeight: String(selectedEnvId) === String(env._id) ? "600" : "400",
										textAlign: "left",
										cursor: "pointer",
									}}
								>
									<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{env.name}</span>
									{env.isDefault && <span style={{ fontSize: "10px", color: "var(--muted)" }}>★</span>}
								</button>
							))}
						</div>
					</div>

					{/* Right: Environment Editor */}
					<div style={{ display: "flex", flexDirection: "column", overflow: "hidden", padding: "16px 20px" }}>
						{error && (
							<div
								style={{
									padding: "8px 12px",
									borderRadius: "6px",
									background: "var(--danger-container)",
									color: "var(--danger)",
									fontSize: "13px",
									marginBottom: "12px",
								}}
							>
								{error}
							</div>
						)}

						<div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
							<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
								<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Environment Name *</label>
								<input
									type="text"
									className="pman-url-input"
									style={{ height: "36px" }}
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>

							<label
								style={{
									display: "flex",
									alignItems: "center",
									gap: "6px",
									fontSize: "13px",
									cursor: "pointer",
									marginTop: "18px",
								}}
							>
								<input
									type="checkbox"
									checked={isDefault}
									onChange={(e) => setIsDefault(e.target.checked)}
									style={{ accentColor: "var(--blue)" }}
								/>
								Default
							</label>
						</div>

						<div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
							<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
								<span style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink)" }}>Variables</span>
								<span style={{ fontSize: "11px", color: "var(--muted)" }}>
									Referenced via <code>{"{{variableName}}"}</code>
								</span>
							</div>

							<table className="kv-table">
								<thead>
									<tr>
										<th style={{ width: "32px", textAlign: "center" }}>✓</th>
										<th style={{ width: "40%" }}>Variable</th>
										<th>Value</th>
										<th style={{ width: "36px" }}></th>
									</tr>
								</thead>
								<tbody>
									{variables.length === 0 ? (
										<tr>
											<td colSpan={4} style={{ textAlign: "center", color: "var(--muted)", padding: "16px" }}>
												No variables defined in this environment.
											</td>
										</tr>
									) : (
										variables.map((v, i) => (
											<tr key={i}>
												<td style={{ textAlign: "center" }}>
													<input
														type="checkbox"
														className="kv-checkbox"
														checked={v.enabled !== false}
														onChange={(e) => updateVariable(i, "enabled", e.target.checked)}
													/>
												</td>
												<td>
													<input
														type="text"
														className="kv-input"
														placeholder="baseUrl"
														value={v.key || ""}
														onChange={(e) => updateVariable(i, "key", e.target.value)}
													/>
												</td>
												<td>
													<input
														type={v.isSecret ? "password" : "text"}
														className="kv-input"
														placeholder="https://api.example.com"
														value={v.value || ""}
														onChange={(e) => updateVariable(i, "value", e.target.value)}
													/>
												</td>
												<td style={{ textAlign: "center" }}>
													<button type="button" className="kv-action-btn" onClick={() => removeVariable(i)}>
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
								onClick={addVariable}
								style={{
									alignSelf: "flex-start",
									padding: "4px 10px",
									borderRadius: "6px",
									border: "1px dashed var(--border)",
									background: "transparent",
									color: "var(--blue)",
									fontSize: "12px",
								}}
							>
								+ Add Variable
							</button>
						</div>

						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								borderTop: "1px solid var(--border)",
								paddingTop: "12px",
								marginTop: "12px",
							}}
						>
							{!isNew && selectedEnvId ? (
								<button
									type="button"
									onClick={handleDeleteClick}
									disabled={saving}
									style={{
										padding: "6px 12px",
										borderRadius: "6px",
										border: 0,
										background: "var(--danger-container)",
										color: "var(--danger)",
										fontSize: "12px",
										fontWeight: "500",
										cursor: "pointer",
									}}
								>
									Delete Environment
								</button>
							) : (
								<div />
							)}

							<button
								type="button"
								onClick={handleSave}
								disabled={saving}
								style={{
									padding: "8px 20px",
									borderRadius: "8px",
									border: 0,
									background: "var(--blue)",
									color: "var(--on-blue)",
									fontSize: "13px",
									fontWeight: "600",
									cursor: "pointer",
								}}
							>
								{saving ? "Saving..." : isNew ? "Create Environment" : "Save Changes"}
							</button>
						</div>
					</div>
				</div>
			</Modal>

			{deleteConfirm && (
				<ConfirmationDialog
					title={deleteConfirm.title}
					message={deleteConfirm.message}
					confirmLabel={deleteConfirm.confirmLabel}
					error={deleteConfirm.error || ""}
					busy={saving}
					onConfirm={deleteConfirm.onConfirm}
					onCancel={deleteConfirm.onCancel}
				/>
			)}
		</>
	);
}
