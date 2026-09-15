import { useState } from "react";

export function EnvironmentDropdown({ environments = [], activeEnvironmentId = null, onSelectEnvironment, onOpenManager }) {
	const [open, setOpen] = useState(false);

	const activeEnv = environments.find((e) => String(e._id) === String(activeEnvironmentId));

	const handleSelect = (envId) => {
		onSelectEnvironment(envId);
		setOpen(false);
	};

	return (
		<div className="select-menu" style={{ width: "220px", position: "relative" }}>
			<button
				type="button"
				role="combobox"
				aria-expanded={open}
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
					🌐 {activeEnv ? activeEnv.name : "No Environment"}
				</span>
				<span style={{ fontSize: "10px", color: "var(--muted)" }}>▼</span>
			</button>

			{open && (
				<>
					<div style={{ position: "fixed", inset: 0, zIndex: 120 }} onClick={() => setOpen(false)} />
					<div className="select-menu-options" style={{ zIndex: 130, width: "100%" }}>
						<button type="button" onClick={() => handleSelect(null)} aria-selected={!activeEnvironmentId}>
							<span>No Environment</span>
							{!activeEnvironmentId && <span>✓</span>}
						</button>

						{environments.map((env) => (
							<button
								key={env._id}
								type="button"
								onClick={() => handleSelect(env._id)}
								aria-selected={String(activeEnvironmentId) === String(env._id)}
							>
								<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
									{env.name} {env.isDefault ? "(Default)" : ""}
								</span>
								{String(activeEnvironmentId) === String(env._id) && <span>✓</span>}
							</button>
						))}

						<div style={{ borderTop: "1px solid var(--border)", marginTop: "4px", paddingTop: "4px" }}>
							<button
								type="button"
								onClick={() => {
									setOpen(false);
									onOpenManager();
								}}
								style={{ color: "var(--blue)", fontWeight: "500" }}
							>
								⚙️ Manage Environments
							</button>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
