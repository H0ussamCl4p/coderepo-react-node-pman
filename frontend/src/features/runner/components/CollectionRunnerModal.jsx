import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { runApi } from "../../runs/run.api.js";

export function CollectionRunnerModal({ isOpen, onClose, collections = [], folders = [], environments = [], activeEnvironmentId = null }) {
	const headingId = `runner-modal-${useId().replace(/:/g, "")}`;
	const [selectedCollectionId, setSelectedCollectionId] = useState("");
	const [selectedFolderId, setSelectedFolderId] = useState("");
	const [selectedEnvId, setSelectedEnvId] = useState("");
	const [activeRun, setActiveRun] = useState(null);
	const [running, setRunning] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		if (collections.length > 0 && !selectedCollectionId) {
			setSelectedCollectionId(collections[0]._id);
		}
		setSelectedEnvId(activeEnvironmentId || (environments[0] ? environments[0]._id : ""));
		setActiveRun(null);
		setRunning(false);
		setError(null);
	}, [collections, environments, activeEnvironmentId, isOpen]);

	// Polling run progress while running
	useEffect(() => {
		let timer;
		if (running && activeRun?._id) {
			timer = setInterval(async () => {
				try {
					const updated = await runApi.get(activeRun._id);
					setActiveRun(updated);
					if (updated.status !== "running") {
						setRunning(false);
					}
				} catch (err) {
					setRunning(false);
				}
			}, 500);
		}
		return () => clearInterval(timer);
	}, [running, activeRun]);

	if (!isOpen) return null;

	const availableFolders = folders.filter((f) => String(f.collectionId) === String(selectedCollectionId));

	const handleStartRun = async () => {
		if (!selectedCollectionId) {
			setError("Please select a collection to run.");
			return;
		}
		try {
			setRunning(true);
			setError(null);
			const run = await runApi.start({
				collectionId: selectedCollectionId,
				folderId: selectedFolderId || null,
				environmentId: selectedEnvId || null,
			});
			setActiveRun(run);
		} catch (err) {
			setError(err.message);
			setRunning(false);
		}
	};

	const handleCancelRun = async () => {
		if (!activeRun?._id) return;
		try {
			await runApi.cancel(activeRun._id);
			setRunning(false);
		} catch (err) {
			setError(err.message);
		}
	};

	const total = activeRun?.totalRequests || 0;
	const completed = activeRun?.completedRequests || 0;
	const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

	return (
		<Modal className="pman-modal pman-modal-lg" labelledBy={headingId} onClose={onClose}>
			<div className="pman-modal-header">
				<h2 id={headingId}>Collection Runner</h2>
				<button type="button" className="icon-button" onClick={onClose}>
					✕
				</button>
			</div>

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

				{/* Configuration controls */}
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "12px", alignItems: "end" }}>
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Collection</label>
						<select
							className="pman-method-select"
							style={{ width: "100%", height: "36px", fontSize: "13px" }}
							value={selectedCollectionId}
							onChange={(e) => {
								setSelectedCollectionId(e.target.value);
								setSelectedFolderId("");
							}}
							disabled={running}
						>
							{collections.map((c) => (
								<option key={c._id} value={c._id}>
									📦 {c.name}
								</option>
							))}
						</select>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Folder</label>
						<select
							className="pman-method-select"
							style={{ width: "100%", height: "36px", fontSize: "13px" }}
							value={selectedFolderId}
							onChange={(e) => setSelectedFolderId(e.target.value)}
							disabled={running || availableFolders.length === 0}
						>
							<option value="">All Folders</option>
							{availableFolders.map((f) => (
								<option key={f._id} value={f._id}>
									📁 {f.name}
								</option>
							))}
						</select>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<label style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>Environment</label>
						<select
							className="pman-method-select"
							style={{ width: "100%", height: "36px", fontSize: "13px" }}
							value={selectedEnvId}
							onChange={(e) => setSelectedEnvId(e.target.value)}
							disabled={running}
						>
							<option value="">No Environment</option>
							{environments.map((e) => (
								<option key={e._id} value={e._id}>
									🌐 {e.name}
								</option>
							))}
						</select>
					</div>

					{running ? (
						<button
							type="button"
							onClick={handleCancelRun}
							style={{
								height: "36px",
								padding: "0 16px",
								borderRadius: "8px",
								border: 0,
								background: "var(--danger)",
								color: "#fff",
								fontWeight: "600",
								fontSize: "13px",
								cursor: "pointer",
							}}
						>
							Cancel
						</button>
					) : (
						<button
							type="button"
							onClick={handleStartRun}
							disabled={!selectedCollectionId}
							style={{
								height: "36px",
								padding: "0 20px",
								borderRadius: "8px",
								border: 0,
								background: "var(--blue)",
								color: "var(--on-blue)",
								fontWeight: "600",
								fontSize: "13px",
								cursor: "pointer",
							}}
						>
							Start Run
						</button>
					)}
				</div>

				{/* Progress bar */}
				{activeRun && (
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--muted)" }}>
							<span>
								Status: <strong>{activeRun.status.toUpperCase()}</strong> ({completed}/{total} requests)
							</span>
							<span>
								Checks: <strong style={{ color: "var(--success)" }}>{activeRun.passedChecks || 0} passed</strong>,{" "}
								<strong style={{ color: "var(--danger)" }}>{activeRun.failedChecks || 0} failed</strong>
							</span>
						</div>
						<div style={{ width: "100%", height: "6px", background: "var(--field)", borderRadius: "3px", overflow: "hidden" }}>
							<div
								style={{
									width: `${percent}%`,
									height: "100%",
									background: activeRun.status === "failed" ? "var(--danger)" : "var(--blue)",
									transition: "width 200ms ease",
								}}
							/>
						</div>
					</div>
				)}

				{/* Results table */}
				<div style={{ flex: 1, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "8px" }}>
					<table className="kv-table" style={{ margin: 0 }}>
						<thead>
							<tr>
								<th style={{ width: "80px", textAlign: "center" }}>Status</th>
								<th style={{ width: "80px" }}>Method</th>
								<th>Request Name</th>
								<th style={{ width: "90px" }}>Time</th>
								<th style={{ width: "110px", textAlign: "center" }}>Checks</th>
							</tr>
						</thead>
						<tbody>
							{!activeRun || activeRun.results?.length === 0 ? (
								<tr>
									<td
										colSpan={5}
										style={{ textAlign: "center", padding: "36px 0", color: "var(--muted)", fontSize: "13px" }}
									>
										Select a collection and click "Start Run" to execute tests.
									</td>
								</tr>
							) : (
								activeRun.results.map((r, i) => (
									<tr key={i}>
										<td style={{ textAlign: "center" }}>
											<span
												className={`pman-status-badge ${
													r.status >= 200 && r.status < 300 ? "pman-status-2xx" : "pman-status-4xx"
												}`}
												style={{ fontSize: "11px", padding: "1px 6px" }}
											>
												{r.status > 0 ? r.status : "ERR"}
											</span>
										</td>
										<td>
											<span className={`method-badge method-${(r.method || "GET").toLowerCase()}`}>{r.method}</span>
										</td>
										<td style={{ fontSize: "13px", fontWeight: "500", color: "var(--ink-strong)" }}>{r.requestName}</td>
										<td style={{ fontSize: "12px", color: "var(--muted)" }}>{r.durationMs} ms</td>
										<td style={{ textAlign: "center" }}>
											<span
												style={{
													display: "inline-block",
													padding: "2px 8px",
													borderRadius: "10px",
													fontSize: "11px",
													fontWeight: "700",
													background: r.passed ? "var(--success-container)" : "var(--danger-container)",
													color: r.passed ? "var(--success)" : "var(--danger)",
												}}
											>
												{r.passed ? "PASS" : "FAIL"}
											</span>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			<div className="pman-modal-footer">
				<button
					type="button"
					onClick={onClose}
					style={{
						padding: "8px 18px",
						borderRadius: "8px",
						border: "1px solid var(--border)",
						background: "transparent",
						color: "var(--ink)",
						fontSize: "13px",
						cursor: "pointer",
					}}
				>
					Close
				</button>
			</div>
		</Modal>
	);
}
