import { useState } from "react";
import { HistoryList } from "../../history/components/HistoryList.jsx";

const treeNodeButtonStyle = {
	display: "flex",
	alignItems: "center",
	gap: "6px",
	minWidth: 0,
	flex: 1,
	padding: 0,
	border: 0,
	background: "transparent",
	color: "inherit",
	font: "inherit",
	textAlign: "left",
};

export function CollectionSidebar({
	tree = { collections: [], folders: [], requests: [] },
	activeRequestId,
	onSelectRequest,
	onCreateCollection,
	onEditCollection,
	onDuplicateCollection,
	onDeleteCollection,
	onCreateFolder,
	onEditFolder,
	onDeleteFolder,
	onCreateRequest,
	onDuplicateRequest,
	onDeleteRequest,
	onOpenRunner,
	historyItems = [],
	onSelectHistory,
	onDeleteHistory,
	onClearHistory,
	loading = false,
	treeError = null,
	treeLoading = false,
	historyError = null,
	onRetryTree,
	onRetryHistory,
}) {
	const [sidebarTab, setSidebarTab] = useState("collections");
	const [searchTerm, setSearchTerm] = useState("");
	const [collapsedCollections, setCollapsedCollections] = useState({});
	const [collapsedFolders, setCollapsedFolders] = useState({});

	const toggleCollection = (id) => {
		setCollapsedCollections((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const toggleFolder = (id) => {
		setCollapsedFolders((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const { collections = [], folders = [], requests = [] } = tree;

	// Filter requests & collections if search term entered
	const filterText = searchTerm.trim().toLowerCase();
	const filteredRequests = requests.filter(
		(r) =>
			!filterText ||
			r.name?.toLowerCase().includes(filterText) ||
			r.url?.toLowerCase().includes(filterText) ||
			r.method?.toLowerCase().includes(filterText),
	);
	const noSearchMatches = Boolean(filterText) && filteredRequests.length === 0;

	// Arrow keys move focus between tree nodes; Enter and Space are handled natively by each node button.
	const handleTreeKeyDown = (event) => {
		const { key } = event;
		if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;
		const nodes = Array.from(event.currentTarget.querySelectorAll('[role="treeitem"]'));
		if (nodes.length === 0) return;
		const current = event.target.closest('[role="treeitem"]');
		const index = nodes.indexOf(current);
		let next;
		if (key === "Home") next = nodes[0];
		else if (key === "End") next = nodes[nodes.length - 1];
		else if (key === "ArrowDown") next = nodes[Math.min(index + 1, nodes.length - 1)];
		else next = index <= 0 ? nodes[0] : nodes[index - 1];
		if (!next) return;
		event.preventDefault();
		next.focus();
	};

	const handleExpandKeyDown = (event, expanded, toggle) => {
		if (event.key === "ArrowRight" && !expanded) {
			event.preventDefault();
			toggle();
		} else if (event.key === "ArrowLeft" && expanded) {
			event.preventDefault();
			toggle();
		}
	};

	const renderRequestNode = (req, col, folder) => {
		const isActive = String(activeRequestId) === String(req._id);
		const method = req.method || "GET";

		return (
			<div
				key={req._id}
				role="none"
				className={`tree-request-row ${isActive ? "active" : ""}`}
				onClick={() => onSelectRequest(req, col, folder)}
			>
				<button
					type="button"
					role="treeitem"
					aria-selected={isActive}
					aria-label={`${method} request ${req.name}`}
					style={treeNodeButtonStyle}
				>
					<span className={`method-badge method-${method.toLowerCase()}`}>{method}</span>
					<span
						style={{
							flex: 1,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{req.name}
					</span>
				</button>
				<div role="none" style={{ display: "flex", alignItems: "center" }} onClick={(e) => e.stopPropagation()}>
					<button
						type="button"
						className="kv-action-btn"
						title={`Duplicate request ${req.name}`}
						aria-label={`Duplicate request ${req.name}`}
						onClick={() => onDuplicateRequest(req._id)}
					>
						<span aria-hidden="true">📋</span>
					</button>
					<button
						type="button"
						className="kv-action-btn"
						title={`Delete request ${req.name}`}
						aria-label={`Delete request ${req.name}`}
						onClick={() => onDeleteRequest(req._id)}
					>
						<span aria-hidden="true">✕</span>
					</button>
				</div>
			</div>
		);
	};

	return (
		<aside className="pman-sidebar">
			{/* Sidebar Nav Tabs (Collections / History) */}
			<div className="pman-sidebar-nav">
				<button
					type="button"
					className={`pman-sidebar-nav-btn ${sidebarTab === "collections" ? "active" : ""}`}
					aria-pressed={sidebarTab === "collections"}
					onClick={() => setSidebarTab("collections")}
				>
					<span aria-hidden="true">📁</span> Collections
				</button>
				<button
					type="button"
					className={`pman-sidebar-nav-btn ${sidebarTab === "history" ? "active" : ""}`}
					aria-pressed={sidebarTab === "history"}
					onClick={() => setSidebarTab("history")}
				>
					<span aria-hidden="true">🕒</span> History
					{historyItems.length > 0 && (
						<span
							style={{
								fontSize: "10px",
								padding: "1px 5px",
								borderRadius: "10px",
								background: "var(--field)",
								color: "var(--muted)",
							}}
						>
							<span className="sr-only">, </span>
							{historyItems.length}
							<span className="sr-only"> entries</span>
						</span>
					)}
				</button>
			</div>

			{sidebarTab === "collections" && (
				<>
					{/* Toolbar with Search and Action Buttons */}
					<div className="pman-sidebar-toolbar">
						<input
							type="search"
							className="pman-sidebar-search"
							placeholder="Search collections..."
							aria-label="Search requests by name, URL, or method"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<div style={{ display: "flex", gap: "4px" }}>
							<button
								type="button"
								onClick={onCreateCollection}
								style={{
									padding: "0 8px",
									height: "32px",
									borderRadius: "6px",
									border: "1px solid var(--border)",
									background: "var(--surface)",
									color: "var(--blue)",
									fontSize: "12px",
									fontWeight: "500",
								}}
								title="Create new collection"
								aria-label="Create new collection"
							>
								+ New
							</button>
							<button
								type="button"
								onClick={onOpenRunner}
								style={{
									padding: "0 10px",
									height: "32px",
									borderRadius: "6px",
									border: 0,
									background: "var(--blue)",
									color: "var(--on-blue)",
									fontSize: "12px",
									fontWeight: "600",
									display: "inline-flex",
									alignItems: "center",
									gap: "4px",
								}}
								title="Open the collection runner"
								aria-label="Open the collection runner"
							>
								<span aria-hidden="true">▶</span> Run
							</button>
						</div>
					</div>

					{/* Collections & Nested Folders Tree */}
					<div className="pman-sidebar-content">
						{treeError ? (
							<div style={{ padding: "12px", textAlign: "center" }}>
								<div
									role="alert"
									style={{
										padding: "12px",
										borderRadius: "6px",
										background: "var(--danger-container)",
										color: "var(--danger)",
										fontSize: "12px",
										marginBottom: "12px",
									}}
								>
									{treeError}
								</div>
								<button
									type="button"
									onClick={onRetryTree}
									disabled={treeLoading}
									aria-label="Retry loading collections"
									style={{
										padding: "6px 12px",
										borderRadius: "6px",
										border: "1px solid var(--blue)",
										background: "transparent",
										color: "var(--blue)",
										fontSize: "12px",
										cursor: treeLoading ? "not-allowed" : "pointer",
										opacity: treeLoading ? 0.5 : 1,
									}}
								>
									{treeLoading ? "Retrying..." : "Retry"}
								</button>
							</div>
						) : treeLoading && collections.length === 0 ? (
							<div
								role="status"
								style={{ textAlign: "center", padding: "36px 12px", color: "var(--muted)", fontSize: "13px" }}
							>
								Loading collections...
							</div>
						) : collections.length === 0 ? (
							<div className="pman-empty-state">
								<h3>No collections yet</h3>
								<p style={{ margin: 0, fontSize: "13px" }}>
									Collections keep related requests together. Create one to get started.
								</p>
								<button
									type="button"
									onClick={onCreateCollection}
									style={{
										padding: "6px 12px",
										borderRadius: "6px",
										border: "1px solid var(--border)",
										background: "var(--field)",
										color: "var(--blue)",
										fontSize: "12px",
										cursor: "pointer",
									}}
								>
									Create Collection
								</button>
							</div>
						) : (
							<>
								{noSearchMatches && (
									<div
										role="status"
										style={{ textAlign: "center", padding: "16px 12px", color: "var(--muted)", fontSize: "13px" }}
									>
										<p style={{ margin: "0 0 8px" }}>No requests match &quot;{searchTerm.trim()}&quot;.</p>
										<button
											type="button"
											onClick={() => setSearchTerm("")}
											style={{
												padding: "4px 10px",
												borderRadius: "6px",
												border: "1px solid var(--border)",
												background: "var(--field)",
												color: "var(--blue)",
												fontSize: "12px",
											}}
										>
											Clear search
										</button>
									</div>
								)}

								<div role="tree" aria-label="Collections" onKeyDown={handleTreeKeyDown}>
									{collections.map((col) => {
										const colFolders = folders.filter((f) => String(f.collectionId) === String(col._id));
										const colRootRequests = filteredRequests.filter(
											(r) => String(r.collectionId) === String(col._id) && !r.folderId,
										);
										const isColExpanded = !collapsedCollections[col._id];

										return (
											<div key={col._id} role="none" className="tree-collection-card">
												{/* Collection Header */}
												<div
													role="none"
													className="tree-collection-header"
													onClick={() => toggleCollection(col._id)}
												>
													<button
														type="button"
														role="treeitem"
														aria-expanded={isColExpanded}
														aria-label={`Collection ${col.name}`}
														onKeyDown={(e) =>
															handleExpandKeyDown(e, isColExpanded, () => toggleCollection(col._id))
														}
														style={treeNodeButtonStyle}
													>
														<span aria-hidden="true" style={{ fontSize: "10px", color: "var(--muted)" }}>
															{isColExpanded ? "▼" : "▶"}
														</span>
														<span aria-hidden="true" style={{ fontSize: "14px" }}>
															📦
														</span>
														<strong
															style={{
																fontSize: "13px",
																color: "var(--ink-strong)",
																overflow: "hidden",
																textOverflow: "ellipsis",
																whiteSpace: "nowrap",
															}}
														>
															{col.name}
														</strong>
													</button>

													{/* Collection Context Actions */}
													<div
														role="none"
														style={{ display: "flex", alignItems: "center", gap: "2px" }}
														onClick={(e) => e.stopPropagation()}
													>
														<button
															type="button"
															className="kv-action-btn"
															title={`Add folder to ${col.name}`}
															aria-label={`Add folder to ${col.name}`}
															onClick={() => onCreateFolder(col)}
														>
															<span aria-hidden="true">+📁</span>
														</button>
														<button
															type="button"
															className="kv-action-btn"
															title={`Add request to ${col.name}`}
															aria-label={`Add request to ${col.name}`}
															onClick={() => onCreateRequest(col, null)}
														>
															<span aria-hidden="true">+📄</span>
														</button>
														<button
															type="button"
															className="kv-action-btn"
															title={`Duplicate collection ${col.name}`}
															aria-label={`Duplicate collection ${col.name}`}
															onClick={() => onDuplicateCollection(col._id)}
														>
															<span aria-hidden="true">📋</span>
														</button>
														<button
															type="button"
															className="kv-action-btn"
															title={`Edit collection ${col.name}`}
															aria-label={`Edit collection ${col.name}`}
															onClick={() => onEditCollection(col)}
														>
															<span aria-hidden="true">✏️</span>
														</button>
														<button
															type="button"
															className="kv-action-btn"
															title={`Delete collection ${col.name}`}
															aria-label={`Delete collection ${col.name}`}
															onClick={() => onDeleteCollection(col._id)}
														>
															<span aria-hidden="true">🗑️</span>
														</button>
													</div>
												</div>

												{isColExpanded && (
													<div role="group" aria-label={`${col.name} contents`} style={{ padding: "4px 6px" }}>
														{/* Folders in this collection */}
														{colFolders.map((folder) => {
															const folderRequests = filteredRequests.filter(
																(r) => String(r.folderId) === String(folder._id),
															);
															const isFolderExpanded = !collapsedFolders[folder._id];

															return (
																<div key={folder._id} role="none" className="tree-folder-card">
																	<div
																		role="none"
																		className="tree-folder-header"
																		onClick={() => toggleFolder(folder._id)}
																	>
																		<button
																			type="button"
																			role="treeitem"
																			aria-expanded={isFolderExpanded}
																			aria-label={`Folder ${folder.name}`}
																			onKeyDown={(e) =>
																				handleExpandKeyDown(e, isFolderExpanded, () =>
																					toggleFolder(folder._id),
																				)
																			}
																			style={treeNodeButtonStyle}
																		>
																			<span
																				aria-hidden="true"
																				style={{ fontSize: "9px", color: "var(--muted)" }}
																			>
																				{isFolderExpanded ? "▼" : "▶"}
																			</span>
																			<span aria-hidden="true" style={{ fontSize: "13px" }}>
																				📁
																			</span>
																			<span
																				style={{
																					fontSize: "12px",
																					fontWeight: "500",
																					color: "var(--ink)",
																					overflow: "hidden",
																					textOverflow: "ellipsis",
																					whiteSpace: "nowrap",
																				}}
																			>
																				{folder.name}
																			</span>
																		</button>

																		<div
																			role="none"
																			style={{ display: "flex", alignItems: "center", gap: "2px" }}
																			onClick={(e) => e.stopPropagation()}
																		>
																			<button
																				type="button"
																				className="kv-action-btn"
																				title={`Add request to folder ${folder.name}`}
																				aria-label={`Add request to folder ${folder.name}`}
																				onClick={() => onCreateRequest(col, folder)}
																			>
																				<span aria-hidden="true">+📄</span>
																			</button>
																			<button
																				type="button"
																				className="kv-action-btn"
																				title={`Rename folder ${folder.name}`}
																				aria-label={`Rename folder ${folder.name}`}
																				onClick={() => onEditFolder(col, folder)}
																			>
																				<span aria-hidden="true">✏️</span>
																			</button>
																			<button
																				type="button"
																				className="kv-action-btn"
																				title={`Delete folder ${folder.name}`}
																				aria-label={`Delete folder ${folder.name}`}
																				onClick={() => onDeleteFolder(col._id, folder._id)}
																			>
																				<span aria-hidden="true">🗑️</span>
																			</button>
																		</div>
																	</div>

																	{isFolderExpanded && (
																		<div
																			role="group"
																			aria-label={`${folder.name} requests`}
																			style={{ paddingLeft: "10px" }}
																		>
																			{folderRequests.length === 0 ? (
																				<p
																					style={{
																						margin: "2px 0 4px",
																						padding: "0 10px",
																						fontSize: "12px",
																						color: "var(--muted)",
																					}}
																				>
																					{filterText ? "No matching requests." : "Empty folder."}
																				</p>
																			) : (
																				folderRequests.map((req) =>
																					renderRequestNode(req, col, folder),
																				)
																			)}
																		</div>
																	)}
																</div>
															);
														})}

														{/* Root requests in this collection */}
														{colRootRequests.map((req) => renderRequestNode(req, col, null))}

														{colFolders.length === 0 && colRootRequests.length === 0 && (
															<p
																style={{
																	margin: "4px 0",
																	padding: "0 6px",
																	fontSize: "12px",
																	color: "var(--muted)",
																}}
															>
																{filterText ? "No matching requests." : "This collection is empty."}
															</p>
														)}
													</div>
												)}
											</div>
										);
									})}
								</div>
							</>
						)}
					</div>
				</>
			)}

			{sidebarTab === "history" && (
				<div className="pman-sidebar-content">
					{historyError ? (
						<div style={{ padding: "12px", textAlign: "center" }}>
							<div
								role="alert"
								style={{
									padding: "12px",
									borderRadius: "6px",
									background: "var(--danger-container)",
									color: "var(--danger)",
									fontSize: "12px",
									marginBottom: "12px",
								}}
							>
								{historyError}
							</div>
							<button
								type="button"
								onClick={onRetryHistory}
								disabled={loading}
								aria-label="Retry loading history"
								style={{
									padding: "6px 12px",
									borderRadius: "6px",
									border: "1px solid var(--blue)",
									background: "transparent",
									color: "var(--blue)",
									fontSize: "12px",
									cursor: loading ? "not-allowed" : "pointer",
									opacity: loading ? 0.5 : 1,
								}}
							>
								{loading ? "Retrying..." : "Retry"}
							</button>
						</div>
					) : (
						<HistoryList
							historyItems={historyItems}
							onSelectHistory={onSelectHistory}
							onDeleteHistory={onDeleteHistory}
							onClearHistory={onClearHistory}
							loading={loading}
						/>
					)}
				</div>
			)}
		</aside>
	);
}
