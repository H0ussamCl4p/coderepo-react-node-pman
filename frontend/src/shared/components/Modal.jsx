import { useEffect, useRef } from "react";

export function Modal({ children, className = "", describedBy, label = "PMan dialog", labelledBy, onClose, role }) {
	const reference = useRef(null);
	const closeReference = useRef(onClose);
	useEffect(() => {
		closeReference.current = onClose;
	}, [onClose]);
	useEffect(() => {
		const dialog = reference.current;
		const opener = document.activeElement;
		if (!dialog.open) dialog.showModal();
		const frame = window.requestAnimationFrame(() => dialog.querySelector("[autofocus], [data-autofocus]")?.focus());
		const cancel = (event) => {
			event.preventDefault();
			closeReference.current();
		};
		dialog.addEventListener("cancel", cancel);
		return () => {
			window.cancelAnimationFrame(frame);
			dialog.removeEventListener("cancel", cancel);
			if (dialog.open) dialog.close();
			if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
		};
	}, []);
	return (
		<dialog
			aria-describedby={describedBy}
			aria-label={labelledBy ? undefined : label}
			aria-labelledby={labelledBy}
			ref={reference}
			role={role}
			className={className}
			onMouseDown={(event) => {
				if (event.target === reference.current) onClose();
			}}
		>
			{children}
		</dialog>
	);
}
