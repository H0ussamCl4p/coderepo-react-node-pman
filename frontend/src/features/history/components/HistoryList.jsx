export function HistoryList({ historyItems = [], onSelectHistory, onDeleteHistory, onClearHistory, loading = false }) {
	if (loading && historyItems.length === 0) {
		return (
			<div style={{ textAlign: "center", padding: "32px 16px", color: "var(--muted)", fontSize: "13px" }}>
				Loading execution history...
			</div>
		);
	}

	if (historyItems.length === 0) {
		return (
			<div style={{ textAlign: "center", padding: "40px 16px", color: "var(--muted)", fontSize: "13px" }}>
				<div style={{ fontSize: "28px", marginBottom: "8px", opacity: 0.6 }}>🕒</div>
				No execution history yet. Sent requests will be recorded here automatically.
			</div>
		);
	}

	const formatTime = (dateStr) => {
		try {
			const d = new Date(dateStr);
			return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
		} catch {
			return "";
		}
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "6px 4px 10px",
					borderBottom: "1px solid var(--divider)",
				}}
			>
				<span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>{historyItems.length} past executions</span>
				<button
					type="button"
					onClick={onClearHistory}
					style={{
						border: 0,
						background: "transparent",
						color: "var(--danger)",
						fontSize: "11px",
						fontWeight: "500",
						cursor: "pointer",
					}}
					title="Clear all history"
				>
					Clear All
				</button>
			</div>

			<div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
				{historyItems.map((item) => {
					const status = item.responseSnapshot?.status || 0;
					const statusClass =
						status >= 200 && status < 300
							? "pman-status-2xx"
							: status >= 300 && status < 400
								? "pman-status-3xx"
								: "pman-status-4xx";

					return (
						<div
							key={item._id}
							onClick={() => onSelectHistory(item)}
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "8px 10px",
								margin: "2px 0",
								borderRadius: "6px",
								cursor: "pointer",
								border: "1px solid transparent",
								transition: "background 100ms ease",
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.background = "var(--hover)";
								e.currentTarget.style.borderColor = "var(--divider)";
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.background = "transparent";
								e.currentTarget.style.borderColor = "transparent";
							}}
						>
							<div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: 1 }}>
								<span className={`method-badge method-${(item.requestSnapshot?.method || "GET").toLowerCase()}`}>
									{item.requestSnapshot?.method || "GET"}
								</span>
								<div style={{ minWidth: 0, flex: 1 }}>
									<div
										style={{
											fontSize: "13px",
											color: "var(--ink-strong)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap",
										}}
									>
										{item.requestName || item.requestSnapshot?.url || "Ad-hoc Request"}
									</div>
									<div
										style={{
											fontSize: "11px",
											color: "var(--muted)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap",
										}}
									>
										{item.requestSnapshot?.url}
									</div>
								</div>
							</div>

							<div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
								<span className={`pman-status-badge ${statusClass}`} style={{ fontSize: "10px", padding: "1px 6px" }}>
									{status > 0 ? status : "ERR"}
								</span>
								<span style={{ fontSize: "11px", color: "var(--faint)" }}>{formatTime(item.createdAt)}</span>
								<button
									type="button"
									onClick={(e) => {
										e.stopPropagation();
										onDeleteHistory(item._id);
									}}
									className="kv-action-btn"
									style={{ width: "22px", height: "22px", fontSize: "11px" }}
									title="Delete entry"
								>
									✕
								</button>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
