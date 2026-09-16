import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";

export function FolderModal({ isOpen, onClose, onSave, collectionName = "", initialData = null }) {
	const baseId = useId().replace(/:/g, "");
	const headingId = `folder-modal-${baseId}`;
	const nameId = `folder-name-${baseId}`;
	const nameErrorId = `folder-name-error-${baseId}`;
	const [name, setName] = useState("");
	const [saving, setSaving] = useState(false);
	const [nameTouched, setNameTouched] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		if (initialData) {
			setName(initialData.name || "");
		} else {
			setName("");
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
			await onSave({ name: name.trim() });
			onClose();
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Modal className="pman-modal pman-modal-sm" labelledBy={headingId} onClose={onClose}>
			<div className="pman-modal-header">
				<h2 id={headingId}>{initialData ? "Rename Folder" : "New Folder"}</h2>
				<button type="button" className="icon-button" onClick={onClose} aria-label="Close folder dialog">
					<span aria-hidden="true">✕</span>
				</button>
			</div>

			<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
				<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
					{collectionName && !initialData && (
						<span style={{ fontSize: "12px", color: "var(--muted)" }}>
							Adding folder to <strong>{collectionName}</strong>
						</span>
					)}

					{error && (
						<div
							role="alert"
							style={{
								padding: "8px 12px",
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
							Folder Name *
						</label>
						<input
							id={nameId}
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="e.g. Authentication or Endpoints"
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
								Enter a folder name.
							</span>
						)}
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
						{saving ? "Saving..." : initialData ? "Save" : "Create Folder"}
					</button>
				</div>
			</form>
		</Modal>
	);
}
