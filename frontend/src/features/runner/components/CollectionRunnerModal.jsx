import { useState, useEffect, useId } from "react";
import { Modal } from "../../../shared/components/Modal.jsx";
import { runApi } from "../../runs/run.api.js";

export function CollectionRunnerModal({ isOpen, onClose, collections = [], folders = [], environments = [], activeEnvironmentId = null }) {
	const baseId = useId().replace(/:/g, "");
	const headingId = `runner-modal-${baseId}`;
	const collectionFieldId = `runner-collection-${baseId}`;
	const folderFieldId = `runner-folder-${baseId}`;
	const environmentFieldId = `runner-environment-${baseId}`;
	const [selectedCollectionId, setSelectedCollectionId] = useState("");
	const [selectedFolderId, setSelectedFolderId] = useState("");
	const [selectedEnvId, setSelectedEnvId] = useState("");
	const [activeRun, setActiveRun] = useState(null);
	const [running, setRunning] = useState(false);
	const [canceling, setCanceling] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		if (collections.length > 0 && !selectedCollectionId) {
			setSelectedCollectionId(collections[0]._id);
		}
		setSelectedEnvId(activeEnvironmentId || (environments[0] ? environments[0]._id : ""));
		setActiveRun(null);
		setRunning(false);
		setCanceling(false);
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
						setCanceling(false);
					}
				} catch (err) {
					setRunning(false);
					setCanceling(false);
				}
			}, 500);
		}
		return () => clearInterval(timer);
	}, [running, activeRun]);

	if (!isOpen) return null;

	const availableFolders = folders.filter((f) => String(f.collectionId) === String(selectedCollectionId));
	const noCollections = collections.length === 0;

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
			setCanceling(true);
			const canceled = await runApi.cancel(activeRun._id);
			if (canceled?._id) setActiveRun(canceled);
			setRunning(false);
		} catch (err) {
			setError(err.message);
		} finally {
			setCanceling(false);
		}
	};

	const total = activeRun?.totalRequests || 0;
	const completed = activeRun?.completedRequests || 0;
	const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
	const passedChecks = activeRun?.passedChecks || 0;
	const failedChecks = activeRun?.failedChecks || 0;
	const runFinished = Boolean(activeRun) && !running && activeRun.status !== "running";
	const runFailed = activeRun?.status === "failed" || failedChecks > 0;
	const runCanceled = activeRun?.status === "cancelled" || activeRun?.status === "canceled";
	const selectedCollection = collections.find((c) => String(c._id) === String(selectedCollectionId));
	const progressLabel = `${completed} of ${total || "?"} requests completed, ${percent}%`;

	return (
		<Modal className="pman-modal pman-modal-lg" labelledBy={headingId} onClose={onClose}>
			<div className="pman-modal-header">
				<h2 id={headingId}>Collection Runner</h2>
				<button type="button" className="icon-button" onClick={onClose} aria-label="Close collection runner">
					<span aria-hidden="true">✕</span>
				</button>
			</div>

			<div className="pman-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }} aria-busy={running}>
				{error && (
					<div
						role="alert"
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

				{noCollections && (
					<div
						style={{
							padding: "10px",
							borderRadius: "6px",
							background: "var(--field)",
							color: "var(--muted)",
							fontSize: "13px",
						}}
					>
						There are no collections to run yet. Create a collection and add requests to it first.
					</div>
				)}

				{/* Configuration controls */}
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "12px", alignItems: "end" }}>
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<label htmlFor={collectionFieldId} style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>
							Collection
						</label>
						<select
							id={collectionFieldId}
							className="pman-method-select"
							style={{ width: "100%", height: "36px", fontSize: "13px" }}
							value={selectedCollectionId}
							onChange={(e) => {
								setSelectedCollectionId(e.target.value);
								setSelectedFolderId("");
							}}
							disabled={running || noCollections}
						>
							{noCollections && <option value="">No collections available</option>}
							{collections.map((c) => (
								<option key={c._id} value={c._id}>
									📦 {c.name}
								</option>
							))}
						</select>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<label htmlFor={folderFieldId} style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>
							Folder
						</label>
						<select
							id={folderFieldId}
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
						<label htmlFor={environmentFieldId} style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "500" }}>
							Environment
						</label>
						<select
							id={environmentFieldId}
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
							disabled={canceling}
							aria-label={selectedCollection ? `Cancel the run of ${selectedCollection.name}` : "Cancel the run in progress"}
							style={{
								height: "36px",
								padding: "0 16px",
								borderRadius: "8px",
								border: 0,
								background: "var(--danger)",
								color: "#fff",
								fontWeight: "600",
								fontSize: "13px",
								cursor: canceling ? "not-allowed" : "pointer",
								opacity: canceling ? 0.6 : 1,
							}}
						>
							{canceling ? "Canceling..." : "Cancel Run"}
						</button>
					) : (
						<button
							type="button"
							onClick={handleStartRun}
							disabled={!selectedCollectionId}
							aria-label={selectedCollection ? `Start run of ${selectedCollection.name}` : "Start run"}
							style={{
								height: "36px",
								padding: "0 20px",
								borderRadius: "8px",
								border: 0,
								background: "var(--blue)",
								color: "var(--on-blue)",
								fontWeight: "600",
								fontSize: "13px",
								cursor: selectedCollectionId ? "pointer" : "not-allowed",
								opacity: selectedCollectionId ? 1 : 0.5,
							}}
						>
							{activeRun ? "Run Again" : "Start Run"}
						</button>
					)}
				</div>

				{/* Progress bar */}
				{activeRun && (
					<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
						<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--muted)" }}>
							<span role="status">
								Status: <strong>{activeRun.status.toUpperCase()}</strong> ({completed}/{total} requests, {percent}%)
							</span>
							<span>
								Checks: <strong style={{ color: "var(--success)" }}>{passedChecks} passed</strong>,{" "}
								<strong style={{ color: "var(--danger)" }}>{failedChecks} failed</strong>
							</span>
						</div>
						<div
							role="progressbar"
							aria-label="Collection run progress"
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={percent}
							aria-valuetext={progressLabel}
							style={{ width: "100%", height: "6px", background: "var(--field)", borderRadius: "3px", overflow: "hidden" }}
						>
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

				{/* Completion summary */}
				{runFinished && (
					<div
						style={{
							padding: "10px 12px",
							borderRadius: "8px",
							fontSize: "13px",
							fontWeight: "500",
							background: runCanceled ? "var(--field)" : runFailed ? "var(--danger-container)" : "var(--success-container)",
							color: runCanceled ? "var(--muted)" : runFailed ? "var(--danger)" : "var(--success)",
						}}
					>
						{runCanceled
							? `Run canceled after ${completed} of ${total} requests.`
							: runFailed
								? `Run finished with ${failedChecks} failed check${failedChecks === 1 ? "" : "s"} across ${completed} request${completed === 1 ? "" : "s"}.`
								: `Run completed: ${completed} request${completed === 1 ? "" : "s"}, ${passedChecks} check${passedChecks === 1 ? "" : "s"} passed.`}
					</div>
				)}

				{/* Results table */}
				<div style={{ flex: 1, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "8px" }}>
					<table className="kv-table" style={{ margin: 0 }}>
						<caption className="sr-only">Collection run results</caption>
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
										{running
											? "Running requests, results appear here as they finish..."
											: 'Select a collection and click "Start Run" to execute tests.'}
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
					aria-label="Close collection runner"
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
