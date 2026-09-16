import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { AuthEditor } from "../../requests/components/AuthEditor.jsx";

export function CollectionModal({ isOpen, onClose, onSave, initialData = null }) {
	const baseId = useId().replace(/:/g, "");
	const headingId = `collection-modal-${baseId}`;
	const nameId = `collection-name-${baseId}`;
	const nameErrorId = `collection-name-error-${baseId}`;
	const descriptionId = `collection-description-${baseId}`;
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [auth, setAuth] = useState({ type: "none" });
	const [saving, setSaving] = useState(false);
	const [nameTouched, setNameTouched] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		if (initialData) {
			setName(initialData.name || "");
			setDescription(initialData.description || "");
			setAuth(initialData.auth || { type: "none" });
		} else {
			setName("");
			setDescription("");
			setAuth({ type: "none" });
		}
		setNameTouched(false);
		setError(null);
	}, [initialData, isOpen]);

	if (!isOpen) return null;

	const nameInvalid = name.trim().length === 0;
	const showNameError = nameTouched && nameInvalid;
	const canSubmit = !nameInvalid && !saving;

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (nameInvalid) {
			setNameTouched(true);
			return;
		}
		try {
			setSaving(true);
			setError(null);
			await onSave({ name: name.trim(), description: description.trim(), auth });
			onClose();
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Modal className="pman-modal" labelledBy={headingId} onClose={onClose}>
			<div className="pman-modal-header">
				<h2 id={headingId}>{initialData ? "Edit Collection" : "New Collection"}</h2>
				<button type="button" className="icon-button" onClick={onClose} aria-label="Close collection dialog">
					<span aria-hidden="true">✕</span>
				</button>
			</div>

			<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
				<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					{error && (
						<div
							role="alert"
							style={{
								padding: "10px",
								borderRadius: "6px",
								background: "var(--danger-container)",
								color: "var(--danger)",
								fontSize: "13px",
							}}
						>
							{error}
						</div>
					)}

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={nameId} style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>
							Collection Name *
						</label>
						<input
							id={nameId}
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="e.g. My API Services"
							value={name}
							onChange={(e) => setName(e.target.value)}
							onBlur={() => setNameTouched(true)}
							aria-required="true"
							aria-invalid={showNameError}
							aria-describedby={showNameError ? nameErrorId : undefined}
							disabled={saving}
							data-autofocus
						/>
						{showNameError && (
							<span id={nameErrorId} style={{ fontSize: "12px", color: "var(--danger)" }}>
								Enter a collection name.
							</span>
						)}
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={descriptionId} style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>
							Description
						</label>
						<textarea
							id={descriptionId}
							className="pman-url-input"
							rows={2}
							style={{ height: "auto", padding: "8px 12px", resize: "vertical" }}
							placeholder="Optional description of this collection..."
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							disabled={saving}
						/>
					</div>

					<div style={{ borderTop: "1px solid var(--border)", paddingTop: "14px" }}>
						<h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--ink)" }}>Default Target Authentication</h4>
						<p style={{ margin: "0 0 12px", fontSize: "12px", color: "var(--muted)" }}>
							Requests inside this collection can inherit these credentials automatically.
						</p>
						<AuthEditor auth={auth} onChange={setAuth} isCollection={true} />
					</div>
				</div>

				<div className="pman-modal-footer">
					<button
						type="button"
						onClick={onClose}
						disabled={saving}
						style={{
							padding: "8px 16px",
							borderRadius: "8px",
							border: "1px solid var(--border)",
							background: "transparent",
							color: "var(--ink)",
							fontSize: "13px",
							opacity: saving ? 0.6 : 1,
							cursor: saving ? "not-allowed" : "pointer",
						}}
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={!canSubmit}
						aria-disabled={!canSubmit}
						style={{
							padding: "8px 20px",
							borderRadius: "8px",
							border: 0,
							background: "var(--blue)",
							color: "var(--on-blue)",
							fontSize: "13px",
							fontWeight: "600",
							opacity: canSubmit ? 1 : 0.5,
							cursor: canSubmit ? "pointer" : "not-allowed",
						}}
					>
						{saving ? "Saving..." : initialData ? "Update Collection" : "Create Collection"}
					</button>
				</div>
			</form>
		</Modal>
	);
}
