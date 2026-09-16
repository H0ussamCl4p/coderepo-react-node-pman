import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";

export function SaveRequestModal({ isOpen, onClose, onSave, collections = [], folders = [], initialRequest = {} }) {
	const baseId = useId().replace(/:/g, "");
	const headingId = `save-request-modal-${baseId}`;
	const nameId = `save-request-name-${baseId}`;
	const nameErrorId = `save-request-name-error-${baseId}`;
	const collectionFieldId = `save-request-collection-${baseId}`;
	const collectionHintId = `save-request-collection-hint-${baseId}`;
	const folderFieldId = `save-request-folder-${baseId}`;
	const folderHintId = `save-request-folder-hint-${baseId}`;
	const [name, setName] = useState("");
	const [collectionId, setCollectionId] = useState("");
	const [folderId, setFolderId] = useState("");
	const [saving, setSaving] = useState(false);
	const [nameTouched, setNameTouched] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		setName(initialRequest.name || "My Request");
		const defaultColId = initialRequest.collectionId || (collections[0] ? collections[0]._id : "");
		setCollectionId(defaultColId);
		setFolderId(initialRequest.folderId || "");
		setNameTouched(false);
		setError(null);
	}, [initialRequest, collections, isOpen]);

	if (!isOpen) return null;

	const availableFolders = folders.filter((f) => String(f.collectionId) === String(collectionId));
	const nameInvalid = name.trim().length === 0;
	const showNameError = nameTouched && nameInvalid;
	const noCollections = collections.length === 0;
	const canSubmit = !nameInvalid && Boolean(collectionId) && !saving;

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (nameInvalid) {
			setNameTouched(true);
			return;
		}
		if (!collectionId) {
			setError("Please select a target collection.");
			return;
		}

		try {
			setSaving(true);
			setError(null);
			await onSave({
				name: name.trim(),
				collectionId,
				folderId: folderId || null,
			});
			onClose();
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Modal className="pman-modal pman-modal-md" labelledBy={headingId} onClose={onClose}>
			<div className="pman-modal-header">
				<h2 id={headingId}>Save Request</h2>
				<button type="button" className="icon-button" onClick={onClose} aria-label="Close save request dialog">
					<span aria-hidden="true">✕</span>
				</button>
			</div>

			<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
				<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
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
							Request Name *
						</label>
						<input
							id={nameId}
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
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
								Enter a request name.
							</span>
						)}
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={collectionFieldId} style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>
							Collection *
						</label>
						<select
							id={collectionFieldId}
							className="pman-method-select"
							style={{ width: "100%", height: "38px", fontSize: "13px" }}
							value={collectionId}
							onChange={(e) => {
								setCollectionId(e.target.value);
								setFolderId("");
							}}
							aria-required="true"
							aria-invalid={noCollections}
							aria-describedby={noCollections ? collectionHintId : undefined}
							disabled={saving || noCollections}
						>
							{noCollections ? (
								<option value="">No collections available</option>
							) : (
								collections.map((c) => (
									<option key={c._id} value={c._id}>
										{c.name}
									</option>
								))
							)}
						</select>
						{noCollections && (
							<span id={collectionHintId} style={{ fontSize: "12px", color: "var(--danger)" }}>
								Create a collection first, then save this request into it.
							</span>
						)}
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label htmlFor={folderFieldId} style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>
							Folder (Optional)
						</label>
						<select
							id={folderFieldId}
							className="pman-method-select"
							style={{ width: "100%", height: "38px", fontSize: "13px" }}
							value={folderId}
							onChange={(e) => setFolderId(e.target.value)}
							aria-describedby={availableFolders.length === 0 ? folderHintId : undefined}
							disabled={saving || availableFolders.length === 0}
						>
							<option value="">Root of Collection</option>
							{availableFolders.map((f) => (
								<option key={f._id} value={f._id}>
									{f.name}
								</option>
							))}
						</select>
						{availableFolders.length === 0 && (
							<span id={folderHintId} style={{ fontSize: "12px", color: "var(--muted)" }}>
								This collection has no folders, so the request is saved at its root.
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
						{saving ? "Saving..." : "Save to Collection"}
					</button>
				</div>
			</form>
		</Modal>
	);
}
