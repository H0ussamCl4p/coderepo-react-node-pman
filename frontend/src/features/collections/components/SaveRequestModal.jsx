import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";

export function SaveRequestModal({ isOpen, onClose, onSave, collections = [], folders = [], initialRequest = {} }) {
	const headingId = `save-request-modal-${useId().replace(/:/g, "")}`;
	const [name, setName] = useState("");
	const [collectionId, setCollectionId] = useState("");
	const [folderId, setFolderId] = useState("");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		setName(initialRequest.name || "My Request");
		const defaultColId = initialRequest.collectionId || (collections[0] ? collections[0]._id : "");
		setCollectionId(defaultColId);
		setFolderId(initialRequest.folderId || "");
		setError(null);
	}, [initialRequest, collections, isOpen]);

	if (!isOpen) return null;

	const availableFolders = folders.filter((f) => String(f.collectionId) === String(collectionId));

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!name.trim()) {
			setError("Request name is required.");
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
				<button type="button" className="icon-button" onClick={onClose}>
					✕
				</button>
			</div>

			<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
				<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
					{error && (
						<div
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
						<label style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>Request Name *</label>
						<input
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							value={name}
							onChange={(e) => setName(e.target.value)}
							data-autofocus
						/>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>Collection *</label>
						<select
							className="pman-method-select"
							style={{ width: "100%", height: "38px", fontSize: "13px" }}
							value={collectionId}
							onChange={(e) => {
								setCollectionId(e.target.value);
								setFolderId("");
							}}
						>
							{collections.length === 0 ? (
								<option value="">No collections available</option>
							) : (
								collections.map((c) => (
									<option key={c._id} value={c._id}>
										{c.name}
									</option>
								))
							)}
						</select>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>Folder (Optional)</label>
						<select
							className="pman-method-select"
							style={{ width: "100%", height: "38px", fontSize: "13px" }}
							value={folderId}
							onChange={(e) => setFolderId(e.target.value)}
							disabled={availableFolders.length === 0}
						>
							<option value="">Root of Collection</option>
							{availableFolders.map((f) => (
								<option key={f._id} value={f._id}>
									📁 {f.name}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="pman-modal-footer">
					<button
						type="button"
						onClick={onClose}
						style={{
							padding: "8px 16px",
							borderRadius: "8px",
							border: "1px solid var(--border)",
							background: "transparent",
							color: "var(--ink)",
							fontSize: "13px",
						}}
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={saving || !collectionId}
						style={{
							padding: "8px 20px",
							borderRadius: "8px",
							border: 0,
							background: "var(--blue)",
							color: "var(--on-blue)",
							fontSize: "13px",
							fontWeight: "600",
						}}
					>
						{saving ? "Saving..." : "Save to Collection"}
					</button>
				</div>
			</form>
		</Modal>
	);
}
