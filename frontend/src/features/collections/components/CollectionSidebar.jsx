import { useState } from "react";
import { HistoryList } from "../../history/components/HistoryList.jsx";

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

	return (
		<aside className="pman-sidebar">
			{/* Sidebar Nav Tabs (Collections / History) */}
			<div className="pman-sidebar-nav">
				<button
					type="button"
					className={`pman-sidebar-nav-btn ${sidebarTab === "collections" ? "active" : ""}`}
					onClick={() => setSidebarTab("collections")}
				>
					<span>📁</span> Collections
				</button>
				<button
					type="button"
					className={`pman-sidebar-nav-btn ${sidebarTab === "history" ? "active" : ""}`}
					onClick={() => setSidebarTab("history")}
				>
					<span>🕒</span> History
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
							{historyItems.length}
						</span>
					)}
				</button>
			</div>

			{sidebarTab === "collections" && (
				<>
					{/* Toolbar with Search and Action Buttons */}
					<div className="pman-sidebar-toolbar">
						<input
							type="text"
							className="pman-sidebar-search"
							placeholder="Search collections..."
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
								title="Run Collection Runner"
							>
								▶ Run
							</button>
						</div>
					</div>

					{/* Collections & Nested Folders Tree */}
					<div className="pman-sidebar-content">
						{treeError ? (
							<div style={{ padding: "12px", textAlign: "center" }}>
								<div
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
						) : collections.length === 0 ? (
							<div style={{ textAlign: "center", padding: "36px 12px", color: "var(--muted)", fontSize: "13px" }}>
								<p>No collections yet.</p>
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
							collections.map((col) => {
								const colFolders = folders.filter((f) => String(f.collectionId) === String(col._id));
								const colRootRequests = filteredRequests.filter(
									(r) => String(r.collectionId) === String(col._id) && !r.folderId,
								);
								const isColCollapsed = Boolean(collapsedCollections[col._id]);

								return (
									<div key={col._id} className="tree-collection-card">
										{/* Collection Header */}
										<div className="tree-collection-header" onClick={() => toggleCollection(col._id)}>
											<div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0 }}>
												<span style={{ fontSize: "10px", color: "var(--muted)" }}>
													{isColCollapsed ? "▶" : "▼"}
												</span>
												<span style={{ fontSize: "14px" }}>📦</span>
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
											</div>

											{/* Collection Context Actions */}
											<div
												style={{ display: "flex", alignItems: "center", gap: "2px" }}
												onClick={(e) => e.stopPropagation()}
											>
												<button
													type="button"
													className="kv-action-btn"
													title="Add Folder"
													onClick={() => onCreateFolder(col)}
												>
													+📁
												</button>
												<button
													type="button"
													className="kv-action-btn"
													title="Add Request"
													onClick={() => onCreateRequest(col, null)}
												>
													+📄
												</button>
												<button
													type="button"
													className="kv-action-btn"
													title="Duplicate Collection"
													onClick={() => onDuplicateCollection(col._id)}
												>
													📋
												</button>
												<button
													type="button"
													className="kv-action-btn"
													title="Edit Collection"
													onClick={() => onEditCollection(col)}
												>
													✏️
												</button>
												<button
													type="button"
													className="kv-action-btn"
													title="Delete Collection"
													onClick={() => onDeleteCollection(col._id)}
												>
													🗑️
												</button>
											</div>
										</div>

										{!isColCollapsed && (
											<div style={{ padding: "4px 6px" }}>
												{/* Folders in this collection */}
												{colFolders.map((folder) => {
													const folderRequests = filteredRequests.filter(
														(r) => String(r.folderId) === String(folder._id),
													);
													const isFolderCollapsed = Boolean(collapsedFolders[folder._id]);

													return (
														<div key={folder._id} className="tree-folder-card">
															<div className="tree-folder-header" onClick={() => toggleFolder(folder._id)}>
																<div
																	style={{
																		display: "flex",
																		alignItems: "center",
																		gap: "6px",
																		minWidth: 0,
																	}}
																>
																	<span style={{ fontSize: "9px", color: "var(--muted)" }}>
																		{isFolderCollapsed ? "▶" : "▼"}
																	</span>
																	<span style={{ fontSize: "13px" }}>📁</span>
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
																</div>

																<div
																	style={{ display: "flex", alignItems: "center", gap: "2px" }}
																	onClick={(e) => e.stopPropagation()}
																>
																	<button
																		type="button"
																		className="kv-action-btn"
																		title="Add Request into Folder"
																		onClick={() => onCreateRequest(col, folder)}
																	>
																		+📄
																	</button>
																	<button
																		type="button"
																		className="kv-action-btn"
																		title="Rename Folder"
																		onClick={() => onEditFolder(col, folder)}
																	>
																		✏️
																	</button>
																	<button
																		type="button"
																		className="kv-action-btn"
																		title="Delete Folder"
																		onClick={() => onDeleteFolder(col._id, folder._id)}
																	>
																		🗑️
																	</button>
																</div>
															</div>

															{!isFolderCollapsed && (
																<div style={{ paddingLeft: "10px" }}>
																	{folderRequests.map((req) => (
																		<div
																			key={req._id}
																			className={`tree-request-row ${String(activeRequestId) === String(req._id) ? "active" : ""}`}
																			onClick={() => onSelectRequest(req, col, folder)}
																		>
																			<span
																				className={`method-badge method-${(req.method || "GET").toLowerCase()}`}
																			>
																				{req.method || "GET"}
																			</span>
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
																			<div
																				style={{ display: "flex", alignItems: "center" }}
																				onClick={(e) => e.stopPropagation()}
																			>
																				<button
																					type="button"
																					className="kv-action-btn"
																					title="Duplicate"
																					onClick={() => onDuplicateRequest(req._id)}
																				>
																					📋
																				</button>
																				<button
																					type="button"
																					className="kv-action-btn"
																					title="Delete"
																					onClick={() => onDeleteRequest(req._id)}
																				>
																					✕
																				</button>
																			</div>
																		</div>
																	))}
																</div>
															)}
														</div>
													);
												})}

												{/* Root requests in this collection */}
												{colRootRequests.map((req) => (
													<div
														key={req._id}
														className={`tree-request-row ${String(activeRequestId) === String(req._id) ? "active" : ""}`}
														onClick={() => onSelectRequest(req, col, null)}
													>
														<span className={`method-badge method-${(req.method || "GET").toLowerCase()}`}>
															{req.method || "GET"}
														</span>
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
														<div
															style={{ display: "flex", alignItems: "center" }}
															onClick={(e) => e.stopPropagation()}
														>
															<button
																type="button"
																className="kv-action-btn"
																title="Duplicate"
																onClick={() => onDuplicateRequest(req._id)}
															>
																📋
															</button>
															<button
																type="button"
																className="kv-action-btn"
																title="Delete"
																onClick={() => onDeleteRequest(req._id)}
															>
																✕
															</button>
														</div>
													</div>
												))}
											</div>
										)}
									</div>
								);
							})
						)}
					</div>
				</>
			)}

			{sidebarTab === "history" && (
				<div className="pman-sidebar-content">
					{historyError ? (
						<div style={{ padding: "12px", textAlign: "center" }}>
							<div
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
