const historyRowButtonStyle = {
	display: "flex",
	alignItems: "center",
	gap: "8px",
	minWidth: 0,
	flex: 1,
	padding: 0,
	border: 0,
	background: "transparent",
	color: "inherit",
	font: "inherit",
	textAlign: "left",
};

export function HistoryList({ historyItems = [], onSelectHistory, onDeleteHistory, onClearHistory, loading = false }) {
	if (loading && historyItems.length === 0) {
		return (
			<div role="status" style={{ textAlign: "center", padding: "32px 16px", color: "var(--muted)", fontSize: "13px" }}>
				Loading execution history...
			</div>
		);
	}

	if (historyItems.length === 0) {
		return (
			<div className="pman-empty-state">
				<div aria-hidden="true" style={{ fontSize: "28px", opacity: 0.6 }}>
					🕒
				</div>
				<h3>No execution history yet</h3>
				<p style={{ margin: 0, fontSize: "13px" }}>Sent requests will be recorded here automatically.</p>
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
					disabled={loading}
					style={{
						border: 0,
						background: "transparent",
						color: "var(--danger)",
						fontSize: "11px",
						fontWeight: "500",
						cursor: loading ? "not-allowed" : "pointer",
						opacity: loading ? 0.5 : 1,
					}}
					title="Clear all history"
					aria-label={`Clear all ${historyItems.length} history entries`}
				>
					Clear All
				</button>
			</div>

			<ul style={{ flex: 1, overflowY: "auto", padding: "6px 0", margin: 0, listStyle: "none" }}>
				{historyItems.map((item) => {
					const status = item.responseSnapshot?.status || 0;
					const statusClass =
						status >= 200 && status < 300
							? "pman-status-2xx"
							: status >= 300 && status < 400
								? "pman-status-3xx"
								: "pman-status-4xx";
					const method = item.requestSnapshot?.method || "GET";
					const label = item.requestName || item.requestSnapshot?.url || "Ad-hoc Request";
					const time = formatTime(item.createdAt);

					return (
						<li
							key={item._id}
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "8px 10px",
								margin: "2px 0",
								borderRadius: "6px",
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
							<button
								type="button"
								onClick={() => onSelectHistory(item)}
								style={historyRowButtonStyle}
								aria-label={`Load ${method} ${label}, responded ${status > 0 ? status : "with an error"} at ${time}`}
							>
								<span className={`method-badge method-${method.toLowerCase()}`}>{method}</span>
								<span style={{ minWidth: 0, flex: 1 }}>
									<span
										style={{
											display: "block",
											fontSize: "13px",
											color: "var(--ink-strong)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap",
										}}
									>
										{label}
									</span>
									<span
										style={{
											display: "block",
											fontSize: "11px",
											color: "var(--muted)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap",
										}}
									>
										{item.requestSnapshot?.url}
									</span>
								</span>
							</button>

							<div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }} aria-hidden="true">
								<span className={`pman-status-badge ${statusClass}`} style={{ fontSize: "10px", padding: "1px 6px" }}>
									{status > 0 ? status : "ERR"}
								</span>
								<span style={{ fontSize: "11px", color: "var(--faint)" }}>{time}</span>
							</div>
							<button
								type="button"
								onClick={() => onDeleteHistory(item._id)}
								className="kv-action-btn"
								style={{ width: "22px", height: "22px", fontSize: "11px", flexShrink: 0, marginLeft: "8px" }}
								title={`Delete history entry for ${label}`}
								aria-label={`Delete history entry for ${label}`}
							>
								<span aria-hidden="true">✕</span>
							</button>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
