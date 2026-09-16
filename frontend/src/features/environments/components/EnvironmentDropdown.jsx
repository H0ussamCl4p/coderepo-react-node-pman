import { useEffect, useId, useRef, useState } from "react";

export function EnvironmentDropdown({ environments = [], activeEnvironmentId = null, onSelectEnvironment, onOpenManager }) {
	const [open, setOpen] = useState(false);
	const menuId = `env-menu-${useId().replace(/:/g, "")}`;
	const triggerRef = useRef(null);
	const menuRef = useRef(null);

	const activeEnv = environments.find((e) => String(e._id) === String(activeEnvironmentId));
	const activeLabel = activeEnv ? activeEnv.name : "No Environment";

	const readItems = () => Array.from(menuRef.current?.querySelectorAll('[role^="menuitem"]') || []);

	useEffect(() => {
		if (!open) return;
		const items = readItems();
		(items.find((item) => item.getAttribute("aria-checked") === "true") || items[0])?.focus();
	}, [open]);

	const closeMenu = (restoreFocus = true) => {
		setOpen(false);
		if (restoreFocus) triggerRef.current?.focus();
	};

	const handleSelect = (envId) => {
		onSelectEnvironment(envId);
		closeMenu();
	};

	const handleKeyDown = (event) => {
		if (event.key === "Escape" && open) {
			event.stopPropagation();
			closeMenu();
			return;
		}
		if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
			event.preventDefault();
			setOpen(true);
			return;
		}
		if (!open) return;
		const items = readItems();
		if (items.length === 0) return;
		const index = items.indexOf(document.activeElement);
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			const step = event.key === "ArrowDown" ? 1 : -1;
			items[(index + step + items.length) % items.length]?.focus();
		} else if (event.key === "Home") {
			event.preventDefault();
			items[0]?.focus();
		} else if (event.key === "End") {
			event.preventDefault();
			items[items.length - 1]?.focus();
		} else if (event.key === "Tab") {
			setOpen(false);
		}
	};

	return (
		<div className="select-menu" style={{ width: "220px", position: "relative" }} onKeyDown={handleKeyDown}>
			<button
				ref={triggerRef}
				type="button"
				aria-controls={open ? menuId : undefined}
				aria-expanded={open}
				aria-haspopup="menu"
				onClick={() => setOpen(!open)}
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "8px",
					height: "36px",
					padding: "0 12px",
					borderRadius: "8px",
					border: "1px solid var(--border)",
					background: "var(--field)",
					color: "var(--ink-strong)",
					fontSize: "13px",
				}}
			>
				<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
					<span aria-hidden="true">🌐 </span>
					<span className="sr-only">Environment: </span>
					{activeLabel}
				</span>
				<span aria-hidden="true" style={{ fontSize: "10px", color: "var(--muted)" }}>
					▼
				</span>
			</button>

			{open && (
				<>
					<div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 120 }} onClick={() => closeMenu(false)} />
					<div
						ref={menuRef}
						className="select-menu-options"
						id={menuId}
						role="menu"
						aria-label="Select an environment"
						style={{ zIndex: 130, width: "100%" }}
					>
						<button type="button" role="menuitemradio" aria-checked={!activeEnvironmentId} onClick={() => handleSelect(null)}>
							<span>No Environment</span>
							{!activeEnvironmentId && <span aria-hidden="true">✓</span>}
						</button>

						{environments.map((env) => {
							const checked = String(activeEnvironmentId) === String(env._id);
							return (
								<button
									key={env._id}
									type="button"
									role="menuitemradio"
									aria-checked={checked}
									onClick={() => handleSelect(env._id)}
								>
									<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
										{env.name}
										{env.isDefault ? " (Default)" : ""}
									</span>
									{checked && <span aria-hidden="true">✓</span>}
								</button>
							);
						})}

						{environments.length === 0 && (
							<p role="none" style={{ margin: 0, padding: "8px 13px", color: "var(--muted)", fontSize: "12px" }}>
								No environments yet. Create one from Manage Environments.
							</p>
						)}

						<div role="none" style={{ borderTop: "1px solid var(--border)", marginTop: "4px", paddingTop: "4px" }}>
							<button
								type="button"
								role="menuitem"
								onClick={() => {
									closeMenu(false);
									onOpenManager();
								}}
								style={{
									display: "flex",
									width: "100%",
									minHeight: "42px",
									alignItems: "center",
									gap: "8px",
									padding: "7px 13px",
									border: 0,
									background: "transparent",
									color: "var(--blue)",
									fontSize: "13px",
									fontWeight: "500",
									textAlign: "left",
								}}
							>
								<span aria-hidden="true">⚙️</span> Manage Environments
							</button>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
