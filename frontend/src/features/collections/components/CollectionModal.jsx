import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { AuthEditor } from "../../requests/components/AuthEditor.jsx";

export function CollectionModal({ isOpen, onClose, onSave, initialData = null }) {
	const headingId = `collection-modal-${useId().replace(/:/g, "")}`;
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [auth, setAuth] = useState({ type: "none" });
	const [saving, setSaving] = useState(false);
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
		setError(null);
	}, [initialData, isOpen]);

	if (!isOpen) return null;

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!name.trim()) {
			setError("Collection name is required.");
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
				<button type="button" className="icon-button" onClick={onClose}>
					✕
				</button>
			</div>

			<form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
				<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					{error && (
						<div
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
						<label style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>Collection Name *</label>
						<input
							type="text"
							className="pman-url-input"
							style={{ height: "38px" }}
							placeholder="e.g. My API Services"
							value={name}
							onChange={(e) => setName(e.target.value)}
							data-autofocus
						/>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<label style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>Description</label>
						<textarea
							className="pman-url-input"
							rows={2}
							style={{ height: "auto", padding: "8px 12px", resize: "vertical" }}
							placeholder="Optional description of this collection..."
							value={description}
							onChange={(e) => setDescription(e.target.value)}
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
						disabled={saving}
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
						{saving ? "Saving..." : initialData ? "Update Collection" : "Create Collection"}
					</button>
				</div>
			</form>
		</Modal>
	);
}
