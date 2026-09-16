import { createPortal } from "react-dom";
import { useId } from "react";
import { Modal } from "./Modal.jsx";

export function ConfirmationDialog({ busy = false, confirmLabel = "Continue", error = "", message = "", onCancel, onConfirm, title }) {
	const baseId = useId().replace(/:/g, "");
	const titleId = `confirmation-${baseId}`;
	const messageId = `confirmation-message-${baseId}`;
	return createPortal(
		<Modal
			className="confirmation-dialog-modal"
			describedBy={message ? messageId : undefined}
			labelledBy={titleId}
			role="alertdialog"
			onClose={() => {
				if (!busy) onCancel();
			}}
		>
			<section aria-busy={busy} className="confirmation-dialog">
				<h2 id={titleId}>{title}</h2>
				{message && <p id={messageId}>{message}</p>}
				{error && (
					<p className="confirmation-dialog-error" role="alert">
						{error}
					</p>
				)}
				<footer>
					<button data-autofocus disabled={busy} type="button" onClick={onCancel}>
						Cancel
					</button>
					<button aria-busy={busy} className="confirmation-confirm" disabled={busy} type="button" onClick={onConfirm}>
						{busy ? "Working…" : confirmLabel}
					</button>
				</footer>
			</section>
		</Modal>,
		document.body,
	);
}
