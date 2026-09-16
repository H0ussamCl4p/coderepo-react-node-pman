import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog.jsx";

export function EnvironmentModal({ isOpen, onClose, environments = [], onCreateEnvironment, onUpdateEnvironment, onDeleteEnvironment }) {
	const headingId = `env-modal-${useId().replace(/:/g, "")}`;
	const nameId = `${headingId}-name`;
	const errorId = `${headingId}-error`;
	const [selectedEnvId, setSelectedEnvId] = useState(null);
	const [name, setName] = useState("");
	const [isDefault, setIsDefault] = useState(false);
	const [variables, setVariables] = useState([]);
	const [isNew, setIsNew] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const [status, setStatus] = useState("");
	const [invalidRow, setInvalidRow] = useState(-1);
	const [deleteConfirm, setDeleteConfirm] = useState(null);

	useEffect(() => {
		if (environments.length > 0 && !selectedEnvId && !isNew) {
			selectEnvironment(environments[0]);
		} else if (environments.length === 0) {
			startNew();
		}
	}, [environments, isOpen]);

	if (!isOpen) return null;

	function resetFeedback() {
		setError(null);
		setStatus("");
		setInvalidRow(-1);
	}

	function selectEnvironment(env) {
		setSelectedEnvId(env._id);
		setName(env.name || "");
		setIsDefault(Boolean(env.isDefault));
		setVariables(Array.isArray(env.variables) ? env.variables : []);
		setIsNew(false);
		resetFeedback();
	}

	function startNew() {
		setSelectedEnvId(null);
		setName("New Environment");
		setIsDefault(false);
		setVariables([{ key: "baseUrl", value: "http://localhost:8000/api/v1/demo", enabled: true, isSecret: false }]);
		setIsNew(true);
		resetFeedback();
	}

	const updateVariable = (index, field, val) => {
		const next = [...variables];
		next[index] = { ...next[index], [field]: val };
		setVariables(next);
		resetFeedback();
	};

	const removeVariable = (index) => {
		setVariables(variables.filter((_, i) => i !== index));
		resetFeedback();
	};

	const addVariable = () => {
		setVariables([...variables, { key: "", value: "", enabled: true, isSecret: false }]);
		resetFeedback();
	};

	const handleSave = async () => {
		if (!name.trim()) {
			setStatus("");
			setError("Environment name is required.");
			return;
		}
		const trimmed = variables.map((v) => ({ ...v, key: String(v?.key || "").trim() }));
		const missingKey = trimmed.findIndex((v) => !v.key && String(v.value || "").trim());
		if (missingKey !== -1) {
			setStatus("");
			setInvalidRow(missingKey);
			setError(`Variable ${missingKey + 1} has a value but no name. Name it or remove the row.`);
			return;
		}
		const cleanVars = trimmed.filter((v) => v.key);
		const duplicate = cleanVars.find((v, i) => cleanVars.findIndex((other) => other.key === v.key) !== i);
		if (duplicate) {
			setStatus("");
			setError(`Variable "${duplicate.key}" is defined more than once. Variable names must be unique.`);
			return;
		}
		try {
			setSaving(true);
			resetFeedback();
			if (isNew) {
				const created = await onCreateEnvironment({
					name: name.trim(),
					isDefault,
					variables: cleanVars,
				});
				selectEnvironment(created);
				setStatus(`Environment "${created?.name || name.trim()}" created.`);
			} else {
				const updated = await onUpdateEnvironment(selectedEnvId, {
					name: name.trim(),
					isDefault,
					variables: cleanVars,
				});
				selectEnvironment(updated);
				setStatus(`Changes to "${updated?.name || name.trim()}" saved.`);
			}
		} catch (err) {
			setError(err.message || "Something went wrong while saving this environment.");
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
					<button type="button" className="icon-button" aria-label="Close environment manager" title="Close" onClick={onClose}>
						<span aria-hidden="true">✕</span>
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
						<div style={{ flex: 1, overflowY: "auto", padding: "6px" }} role="group" aria-label="Environments">
							{environments.length === 0 && (
								<p style={{ margin: 0, padding: "12px", color: "var(--muted)", fontSize: "12px" }}>
									No environments yet. Name the one on the right and save it to get started.
								</p>
							)}
							{environments.map((env) => {
								const selected = String(selectedEnvId) === String(env._id);
								return (
									<button
										key={env._id}
										type="button"
										aria-current={selected ? "true" : undefined}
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
											background: selected ? "var(--accent-tint)" : "transparent",
											color: selected ? "var(--accent-ink)" : "var(--ink)",
											fontSize: "13px",
											fontWeight: selected ? "600" : "400",
											textAlign: "left",
											cursor: "pointer",
										}}
									>
										<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											{env.name}
										</span>
										{env.isDefault && (
											<span style={{ fontSize: "10px", color: "var(--muted)" }}>
												<span aria-hidden="true">★</span>
												<span className="sr-only">Default environment</span>
											</span>
										)}
									</button>
								);
							})}
						</div>
					</div>

					{/* Right: Environment Editor */}
					<div style={{ display: "flex", flexDirection: "column", overflow: "hidden", padding: "16px 20px" }}>
						{error && (
							<div
								id={errorId}
								role="alert"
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
						{!error && status && (
							<div
								style={{
									padding: "8px 12px",
									borderRadius: "6px",
									background: "var(--accent-tint)",
									color: "var(--accent-ink)",
									fontSize: "13px",
									marginBottom: "12px",
								}}
							>
								{status}
							</div>
						)}

						<div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
							<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
								<label htmlFor={nameId} style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>
									Environment Name *
								</label>
								<input
									id={nameId}
									data-autofocus
									type="text"
									className="pman-url-input"
									required
									aria-describedby={error ? errorId : undefined}
									aria-invalid={error && !name.trim() ? "true" : undefined}
									style={{ height: "36px" }}
									value={name}
									onChange={(e) => {
										setName(e.target.value);
										resetFeedback();
									}}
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
										<th style={{ width: "32px", textAlign: "center" }}>
											<span aria-hidden="true">✓</span>
											<span className="sr-only">Enabled</span>
										</th>
										<th style={{ width: "40%" }}>Variable</th>
										<th>Value</th>
										<th style={{ width: "36px" }}>
											<span className="sr-only">Actions</span>
										</th>
									</tr>
								</thead>
								<tbody>
									{variables.length === 0 ? (
										<tr>
											<td colSpan={4} style={{ textAlign: "center", color: "var(--muted)", padding: "16px" }}>
												No variables yet. Use &ldquo;+ Add Variable&rdquo; to define your first one.
											</td>
										</tr>
									) : (
										variables.map((v, i) => {
											const rowLabel = String(v.key || "").trim() || `row ${i + 1}`;
											return (
												<tr key={i}>
													<td style={{ textAlign: "center" }}>
														<input
															type="checkbox"
															className="kv-checkbox"
															aria-label={`Enable variable ${rowLabel}`}
															checked={v.enabled !== false}
															onChange={(e) => updateVariable(i, "enabled", e.target.checked)}
														/>
													</td>
													<td>
														<input
															type="text"
															className="kv-input"
															placeholder="baseUrl"
															aria-label={`Name of variable ${i + 1}`}
															aria-invalid={invalidRow === i ? "true" : undefined}
															aria-describedby={invalidRow === i ? errorId : undefined}
															value={v.key || ""}
															onChange={(e) => updateVariable(i, "key", e.target.value)}
														/>
													</td>
													<td>
														<input
															type={v.isSecret ? "password" : "text"}
															className="kv-input"
															placeholder="https://api.example.com"
															aria-label={`Value of variable ${rowLabel}`}
															value={v.value || ""}
															onChange={(e) => updateVariable(i, "value", e.target.value)}
														/>
													</td>
													<td style={{ textAlign: "center" }}>
														<button
															type="button"
															className="kv-action-btn"
															aria-label={`Remove variable ${rowLabel}`}
															title={`Remove variable ${rowLabel}`}
															onClick={() => removeVariable(i)}
														>
															<span aria-hidden="true">✕</span>
														</button>
													</td>
												</tr>
											);
										})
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
										cursor: saving ? "not-allowed" : "pointer",
										opacity: saving ? 0.6 : 1,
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
								aria-busy={saving}
								style={{
									padding: "8px 20px",
									borderRadius: "8px",
									border: 0,
									background: "var(--blue)",
									color: "var(--on-blue)",
									fontSize: "13px",
									fontWeight: "600",
									cursor: saving ? "progress" : "pointer",
									opacity: saving ? 0.6 : 1,
								}}
							>
								{saving ? "Saving…" : isNew ? "Create Environment" : "Save Changes"}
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
