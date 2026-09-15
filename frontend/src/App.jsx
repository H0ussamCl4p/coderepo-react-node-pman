import { useCallback, useEffect, useState } from "react";
import { collectionApi } from "./features/collections/collection.api.js";
import { requestApi } from "./features/requests/request.api.js";
import { environmentApi } from "./features/environments/environment.api.js";
import { executionApi } from "./features/executions/execution.api.js";
import { profileApi } from "./features/profiles/profile.api.js";
import { authApi } from "./features/auth/auth.api.js";
import { ProfilePicker } from "./features/profiles/ProfilePicker.jsx";
import { ProfileAvatar } from "./features/profiles/ProfileAvatar.jsx";
import { WorkspaceLogin } from "./features/auth/WorkspaceLogin.jsx";
import { hasProfileToken, hasSessionToken, setProfileToken, setSessionToken } from "./shared/api/client.js";
import { ConfirmationDialog } from "./shared/components/ConfirmationDialog.jsx";

import { CollectionSidebar } from "./features/collections/components/CollectionSidebar.jsx";
import { CollectionModal } from "./features/collections/components/CollectionModal.jsx";
import { FolderModal } from "./features/collections/components/FolderModal.jsx";
import { SaveRequestModal } from "./features/collections/components/SaveRequestModal.jsx";
import { RequestBuilder } from "./features/requests/components/RequestBuilder.jsx";
import { ResponseViewer } from "./features/responses/components/ResponseViewer.jsx";
import { EnvironmentDropdown } from "./features/environments/components/EnvironmentDropdown.jsx";
import { EnvironmentModal } from "./features/environments/components/EnvironmentModal.jsx";
import { CollectionRunnerModal } from "./features/runner/components/CollectionRunnerModal.jsx";

const DEFAULT_REQUEST = {
	name: "New Request",
	method: "GET",
	url: "{{baseUrl}}/echo",
	queryParams: [{ key: "source", value: "pman", enabled: true, description: "" }],
	headers: [{ key: "Content-Type", value: "application/json", enabled: true, description: "" }],
	body: {
		mode: "json",
		raw: JSON.stringify({ message: "Hello from PMan!", timestamp: new Date().toISOString() }, null, 2),
		urlencoded: [],
	},
	targetAuth: { type: "inherit" },
	checks: [
		{ type: "statusCode", expectedValue: "200", enabled: true },
		{ type: "maxLatency", expectedValue: "1000", enabled: true },
	],
};

function AppBootScreen() {
	return (
		<main className="app-boot" aria-label="Loading PMan" role="status">
			<div className="app-boot-brand">
				<span className="brand-date" style={{ background: "linear-gradient(135deg, #ea4335 0 72%, #c5221f 72%)" }}>
					⚡
				</span>
				<strong>PMan API Client</strong>
			</div>
			<div className="app-boot-progress" aria-hidden="true">
				<span />
			</div>
		</main>
	);
}

export function PManWorkspace({ activeProfile, onLogout, onSwitchProfile }) {
	// Tree state
	const [tree, setTree] = useState({ collections: [], folders: [], requests: [] });
	const [treeLoading, setTreeLoading] = useState(true);
	const [treeError, setTreeError] = useState(null);

	// Environments state
	const [environments, setEnvironments] = useState([]);
	const [activeEnvId, setActiveEnvId] = useState(activeProfile.activeEnvironmentId || null);
	const [envError, setEnvError] = useState(null);

	// History state
	const [historyItems, setHistoryItems] = useState([]);
	const [historyLoading, setHistoryLoading] = useState(false);
	const [historyError, setHistoryError] = useState(null);

	// Request & Execution state
	const [activeRequest, setActiveRequest] = useState(DEFAULT_REQUEST);
	const [activeResponse, setActiveResponse] = useState(null);
	const [sending, setSending] = useState(false);
	const [sendError, setSendError] = useState(null);

	// Modals state
	const [collectionModal, setCollectionModal] = useState({ open: false, data: null });
	const [folderModal, setFolderModal] = useState({ open: false, collection: null, folder: null });
	const [saveModalOpen, setSaveModalOpen] = useState(false);
	const [envModalOpen, setEnvModalOpen] = useState(false);
	const [runnerModalOpen, setRunnerModalOpen] = useState(false);

	// Confirmation & Error state
	const [confirmState, setConfirmState] = useState(null);
	const [saveError, setSaveError] = useState(null);

	// Mobile sidebar toggle
	const [sidebarVisible, setSidebarVisible] = useState(false);

	// Profile menu & Theme
	const [profileMenuOpen, setProfileMenuOpen] = useState(false);
	const [theme, setTheme] = useState(() => localStorage.getItem("pman-theme") || "dark");

	const toggleTheme = (nextTheme) => {
		setTheme(nextTheme);
		localStorage.setItem("pman-theme", nextTheme);
		document.documentElement.setAttribute("data-theme", nextTheme);
	};

	useEffect(() => {
		document.documentElement.setAttribute("data-theme", theme);
	}, [theme]);

	// Close profile menu and sidebar on Escape
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === "Escape") {
				if (profileMenuOpen) {
					setProfileMenuOpen(false);
				}
				if (sidebarVisible) {
					setSidebarVisible(false);
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [profileMenuOpen, sidebarVisible]);

	// Load Tree
	const loadTree = useCallback(async () => {
		try {
			setTreeLoading(true);
			setTreeError(null);
			const data = await collectionApi.getTree();
			setTree(data);
		} catch (err) {
			setTreeError(err.message);
			setTree({ collections: [], folders: [], requests: [] });
		} finally {
			setTreeLoading(false);
		}
	}, []);

	// Load Environments
	const loadEnvironments = useCallback(async () => {
		try {
			setEnvError(null);
			const data = await environmentApi.list();
			setEnvironments(data);
		} catch (err) {
			setEnvError(err.message);
			setEnvironments([]);
		}
	}, []);

	// Load History
	const loadHistory = useCallback(async () => {
		try {
			setHistoryLoading(true);
			setHistoryError(null);
			const data = await executionApi.listHistory(50, 0);
			setHistoryItems(data);
		} catch (err) {
			setHistoryError(err.message);
			setHistoryItems([]);
		} finally {
			setHistoryLoading(false);
		}
	}, []);

	useEffect(() => {
		loadTree();
		loadEnvironments();
		loadHistory();
	}, [loadTree, loadEnvironments, loadHistory]);

	// Handle Send Request
	const handleSend = async () => {
		try {
			setSending(true);
			setSendError(null);
			const { result } = await executionApi.send(activeRequest, activeEnvId);
			setActiveResponse(result);
			loadHistory(); // refresh history list
		} catch (err) {
			setSendError(err.message);
			setActiveResponse(null);
		} finally {
			setSending(false);
		}
	};

	// Handle Save Request
	const handleSaveClick = async () => {
		if (activeRequest._id) {
			// Already saved request -> update directly
			try {
				const updated = await requestApi.update(activeRequest._id, activeRequest);
				setActiveRequest({ ...activeRequest, ...updated });
				loadTree();
				setSaveError(null);
			} catch (err) {
				setSaveError(err.message);
			}
		} else {
			// New unsaved request -> open Save Modal
			setSaveModalOpen(true);
		}
	};

	const handleSaveModalConfirm = async ({ name, collectionId, folderId }) => {
		const newReq = await requestApi.create({
			...activeRequest,
			name,
			collectionId,
			folderId,
		});
		setActiveRequest({ ...activeRequest, ...newReq });
		loadTree();
	};

	// Request Selection
	const handleSelectRequest = (req, col, folder) => {
		setActiveRequest({
			...req,
			collectionName: col?.name,
			folderName: folder?.name,
		});
		setActiveResponse(null);
		setSendError(null);
	};

	// History Selection
	const handleSelectHistory = (historyItem) => {
		setActiveRequest({
			name: historyItem.requestName || "History Request",
			method: historyItem.requestSnapshot?.method || "GET",
			url: historyItem.requestSnapshot?.url || "",
			queryParams: [],
			headers: Object.entries(historyItem.requestSnapshot?.headers || {}).map(([key, value]) => ({
				key,
				value: String(value),
				enabled: true,
			})),
			body: {
				mode: historyItem.requestSnapshot?.bodyMode || "none",
				raw: historyItem.requestSnapshot?.body || "",
				urlencoded: [],
			},
			targetAuth: { type: "none" },
			checks: (historyItem.checkResults || []).map((c) => ({
				type: c.type,
				property: c.property,
				expectedValue: c.expectedValue,
				enabled: true,
			})),
		});

		setActiveResponse({
			status: historyItem.responseSnapshot?.status,
			statusText: historyItem.responseSnapshot?.statusText,
			durationMs: historyItem.durationMs,
			sizeBytes: historyItem.sizeBytes,
			responseHeaders: historyItem.responseSnapshot?.headers || {},
			responseText: historyItem.responseSnapshot?.body || "",
			isJson: historyItem.responseSnapshot?.isJson,
			jsonBody: historyItem.responseSnapshot?.isJson ? JSON.parse(historyItem.responseSnapshot?.body || "null") : null,
			checkResults: historyItem.checkResults || [],
		});
	};

	// Environment Switching
	const handleSelectEnvironment = async (envId) => {
		try {
			setEnvError(null);
			await environmentApi.setActive(envId);
			setActiveEnvId(envId);
		} catch (err) {
			setEnvError(err.message);
		}
	};

	// Collection CRUD handlers
	const handleCreateCollection = () => {
		setCollectionModal({ open: true, data: null });
	};

	const handleEditCollection = (col) => {
		setCollectionModal({ open: true, data: col });
	};

	const handleSaveCollection = async (data) => {
		try {
			if (collectionModal.data) {
				await collectionApi.update(collectionModal.data._id, data);
			} else {
				await collectionApi.create(data);
			}
			loadTree();
		} catch (err) {
			setSaveError(err.message);
		}
	};

	const handleDuplicateCollection = async (id) => {
		try {
			await collectionApi.duplicate(id);
			loadTree();
		} catch (err) {
			setSaveError(err.message);
		}
	};

	const handleDeleteCollection = async (id) => {
		setConfirmState({
			title: "Delete Collection",
			message: "Delete this collection and all contained requests?",
			confirmLabel: "Delete",
			onConfirm: async () => {
				try {
					await collectionApi.delete(id);
					loadTree();
					setConfirmState(null);
				} catch (err) {
					setConfirmState((prev) => (prev ? { ...prev, error: err.message } : null));
				}
			},
			onCancel: () => setConfirmState(null),
		});
	};

	// Folder CRUD handlers
	const handleCreateFolder = (col) => {
		setFolderModal({ open: true, collection: col, folder: null });
	};

	const handleEditFolder = (col, folder) => {
		setFolderModal({ open: true, collection: col, folder });
	};

	const handleSaveFolder = async (data) => {
		try {
			if (folderModal.folder) {
				await collectionApi.updateFolder(folderModal.collection._id, folderModal.folder._id, data);
			} else {
				await collectionApi.createFolder(folderModal.collection._id, data);
			}
			loadTree();
		} catch (err) {
			setSaveError(err.message);
		}
	};

	const handleDeleteFolder = async (colId, folderId) => {
		setConfirmState({
			title: "Delete Folder",
			message: "Delete this folder and all contained requests?",
			confirmLabel: "Delete",
			onConfirm: async () => {
				try {
					await collectionApi.deleteFolder(colId, folderId);
					loadTree();
					setConfirmState(null);
				} catch (err) {
					setConfirmState((prev) => (prev ? { ...prev, error: err.message } : null));
				}
			},
			onCancel: () => setConfirmState(null),
		});
	};

	// Request CRUD handlers
	const handleCreateRequestInTree = (col, folder) => {
		setActiveRequest({
			...DEFAULT_REQUEST,
			name: "New Request",
			collectionId: col._id,
			folderId: folder ? folder._id : null,
			collectionName: col.name,
			folderName: folder?.name,
			_id: undefined,
		});
		setActiveResponse(null);
	};

	const handleDuplicateRequest = async (id) => {
		try {
			await requestApi.duplicate(id);
			loadTree();
		} catch (err) {
			setSaveError(err.message);
		}
	};

	const handleDeleteRequest = async (id) => {
		setConfirmState({
			title: "Delete Request",
			message: "Delete this saved request?",
			confirmLabel: "Delete",
			onConfirm: async () => {
				try {
					await requestApi.delete(id);
					if (activeRequest._id === id) {
						setActiveRequest(DEFAULT_REQUEST);
					}
					loadTree();
					setConfirmState(null);
				} catch (err) {
					setConfirmState((prev) => (prev ? { ...prev, error: err.message } : null));
				}
			},
			onCancel: () => setConfirmState(null),
		});
	};

	// History CRUD
	const handleDeleteHistory = async (id) => {
		try {
			await executionApi.deleteHistory(id);
			loadHistory();
		} catch (err) {
			setSaveError(err.message);
		}
	};

	const handleClearHistory = async () => {
		setConfirmState({
			title: "Clear History",
			message: "Clear all execution history?",
			confirmLabel: "Clear",
			onConfirm: async () => {
				try {
					await executionApi.clearHistory();
					loadHistory();
					setConfirmState(null);
				} catch (err) {
					setConfirmState((prev) => (prev ? { ...prev, error: err.message } : null));
				}
			},
			onCancel: () => setConfirmState(null),
		});
	};

	return (
		<div className="app-shell">
			{/* Top Application Header */}
			<header className="app-header">
				<div className="brand app-brand">
					<span className="brand-date" style={{ background: "linear-gradient(135deg, #ea4335 0 72%, #c5221f 72%)" }}>
						⚡
					</span>
					<strong>PMan</strong>
				</div>

				<div className="app-env-dropdown">
					<EnvironmentDropdown
						environments={environments}
						activeEnvironmentId={activeEnvId}
						onSelectEnvironment={handleSelectEnvironment}
						onOpenManager={() => setEnvModalOpen(true)}
					/>
				</div>

				<div className="header-actions">
					{/* Theme Toggle */}
					<div className="theme-toggle app-theme-toggle">
						<button type="button" aria-pressed={theme === "light"} onClick={() => toggleTheme("light")} title="Light theme">
							☀️
						</button>
						<button type="button" aria-pressed={theme === "dark"} onClick={() => toggleTheme("dark")} title="Dark theme">
							🌙
						</button>
					</div>

					{/* Profile Menu Anchor */}
					<div className="profile-menu-anchor">
						<button
							type="button"
							className="header-profile-button"
							onClick={() => setProfileMenuOpen(!profileMenuOpen)}
							aria-expanded={profileMenuOpen}
							title={`Active Profile: ${activeProfile.name}`}
						>
							<ProfileAvatar profile={activeProfile} size="small" />
						</button>

						{profileMenuOpen && (
							<>
								<div className="app-profile-overlay" onClick={() => setProfileMenuOpen(false)} />
								<div className="profile-menu app-profile-menu">
									<div className="profile-menu-identity">
										<ProfileAvatar profile={activeProfile} size="medium" />
										<strong>{activeProfile.name}</strong>
										<span>{activeProfile.email}</span>
									</div>

									<button
										type="button"
										className="profile-switch-button"
										onClick={() => {
											setProfileMenuOpen(false);
											onSwitchProfile();
										}}
									>
										<span className="profile-switch-icon">👥</span>
										<span>
											<strong>Switch Profile</strong>
											<small>Select another workspace user</small>
										</span>
										<span>›</span>
									</button>

									<div className="app-profile-signout">
										<button
											type="button"
											onClick={() => {
												setProfileMenuOpen(false);
												onLogout();
											}}
											className="app-profile-signout-btn"
										>
											Sign Out of Workspace
										</button>
									</div>
								</div>
							</>
						)}
					</div>
				</div>
			</header>

			{/* Main Workspace: Sidebar + Builder & Response */}
			<div className="pman-workspace">
				<div className={`pman-sidebar-container ${sidebarVisible ? "visible" : ""}`}>
					<button
						type="button"
						className="pman-sidebar-toggle"
						onClick={() => setSidebarVisible(false)}
						aria-label="Close sidebar"
						aria-expanded={sidebarVisible}
					>
						✕
					</button>
					<CollectionSidebar
						tree={tree}
						activeRequestId={activeRequest._id}
						onSelectRequest={handleSelectRequest}
						onCreateCollection={handleCreateCollection}
						onEditCollection={handleEditCollection}
						onDuplicateCollection={handleDuplicateCollection}
						onDeleteCollection={handleDeleteCollection}
						onCreateFolder={handleCreateFolder}
						onEditFolder={handleEditFolder}
						onDeleteFolder={handleDeleteFolder}
						onCreateRequest={handleCreateRequestInTree}
						onDuplicateRequest={handleDuplicateRequest}
						onDeleteRequest={handleDeleteRequest}
						onOpenRunner={() => setRunnerModalOpen(true)}
						historyItems={historyItems}
						onSelectHistory={handleSelectHistory}
						onDeleteHistory={handleDeleteHistory}
						onClearHistory={handleClearHistory}
						loading={historyLoading}
						treeError={treeError}
						treeLoading={treeLoading}
						historyError={historyError}
						onRetryTree={loadTree}
						onRetryHistory={loadHistory}
					/>
				</div>

				<main className="pman-main-pane">
					<div className="pman-main-toolbar-mobile">
						<button
							type="button"
							className="pman-sidebar-nav-btn"
							onClick={() => setSidebarVisible(!sidebarVisible)}
							aria-label="Toggle collections sidebar"
							aria-expanded={sidebarVisible}
						>
							📁 {sidebarVisible ? "Hide" : "Show"}
						</button>
					</div>
					{saveError && (
						<div
							style={{
								padding: "10px 16px",
								background: "var(--danger-container)",
								color: "var(--danger)",
								fontSize: "13px",
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
							}}
						>
							<span>{saveError}</span>
							<button type="button" className="icon-button" onClick={() => setSaveError(null)} style={{ marginLeft: "8px" }}>
								✕
							</button>
						</div>
					)}
					<RequestBuilder
						activeRequest={activeRequest}
						onChange={setActiveRequest}
						onSend={handleSend}
						onSave={handleSaveClick}
						sending={sending}
					/>

					<ResponseViewer response={activeResponse} loading={sending} error={sendError} />
				</main>
			</div>

			{/* Modals */}
			<CollectionModal
				isOpen={collectionModal.open}
				onClose={() => setCollectionModal({ open: false, data: null })}
				onSave={handleSaveCollection}
				initialData={collectionModal.data}
			/>

			<FolderModal
				isOpen={folderModal.open}
				onClose={() => setFolderModal({ open: false, collection: null, folder: null })}
				onSave={handleSaveFolder}
				collectionName={folderModal.collection?.name}
				initialData={folderModal.folder}
			/>

			<SaveRequestModal
				isOpen={saveModalOpen}
				onClose={() => setSaveModalOpen(false)}
				onSave={handleSaveModalConfirm}
				collections={tree.collections}
				folders={tree.folders}
				initialRequest={activeRequest}
			/>

			<EnvironmentModal
				isOpen={envModalOpen}
				onClose={() => setEnvModalOpen(false)}
				environments={environments}
				onCreateEnvironment={async (data) => {
					try {
						const env = await environmentApi.create(data);
						loadEnvironments();
						return env;
					} catch (err) {
						setSaveError(err.message);
						throw err;
					}
				}}
				onUpdateEnvironment={async (id, data) => {
					try {
						const env = await environmentApi.update(id, data);
						loadEnvironments();
						return env;
					} catch (err) {
						setSaveError(err.message);
						throw err;
					}
				}}
				onDeleteEnvironment={async (id) => {
					try {
						await environmentApi.delete(id);
						if (activeEnvId === id) setActiveEnvId(null);
						loadEnvironments();
					} catch (err) {
						setSaveError(err.message);
						throw err;
					}
				}}
			/>

			<CollectionRunnerModal
				isOpen={runnerModalOpen}
				onClose={() => setRunnerModalOpen(false)}
				collections={tree.collections}
				folders={tree.folders}
				environments={environments}
				activeEnvironmentId={activeEnvId}
			/>

			{confirmState && (
				<ConfirmationDialog
					title={confirmState.title}
					message={confirmState.message}
					confirmLabel={confirmState.confirmLabel}
					error={confirmState.error || ""}
					busy={false}
					onConfirm={confirmState.onConfirm}
					onCancel={confirmState.onCancel}
				/>
			)}
		</div>
	);
}

export default function App() {
	const [bootstrapping, setBootstrapping] = useState(true);
	const [account, setAccount] = useState(null);
	const [profiles, setProfiles] = useState(null);
	const [selectedProfileId, setSelectedProfileId] = useState(() => localStorage.getItem("pman-profile-id") || "");
	const [switchingFrom, setSwitchingFrom] = useState("");
	const [authLoading, setAuthLoading] = useState(false);
	const [authError, setAuthError] = useState("");
	const [profileError, setProfileError] = useState("");

	const loadProfiles = useCallback(async () => {
		try {
			setProfileError("");
			const result = await profileApi.list();
			setProfiles(result);
			return result;
		} catch (error) {
			setProfileError(error.message);
			setProfiles([]);
			return [];
		}
	}, []);

	useEffect(() => {
		const expire = (event) => {
			setProfileToken("");
			setSessionToken("");
			localStorage.removeItem("pman-profile-id");
			setSelectedProfileId("");
			setAccount(null);
			setProfiles(null);
			setAuthError(event.detail || "Your PMan session has expired.");
		};
		window.addEventListener("pman-session-expired", expire);
		return () => window.removeEventListener("pman-session-expired", expire);
	}, []);

	useEffect(() => {
		let active = true;
		const restore = async () => {
			if (!hasSessionToken()) {
				if (active) setBootstrapping(false);
				return;
			}
			let restoredSession = null;
			let restoreError = null;
			try {
				restoredSession = await authApi.session();
			} catch (error) {
				restoreError = error;
				if (hasProfileToken()) {
					setProfileToken("");
					localStorage.removeItem("pman-profile-id");
					try {
						restoredSession = await authApi.session();
						restoreError = null;
					} catch (sessionError) {
						restoreError = sessionError;
					}
				}
			}
			if (!active) return;
			if (!restoredSession) {
				setProfileToken("");
				setSessionToken("");
				localStorage.removeItem("pman-profile-id");
				setAuthError(restoreError?.message || "Your PMan session has expired.");
				setBootstrapping(false);
				return;
			}
			let restoredProfiles = [];
			let restoredProfileError = "";
			try {
				restoredProfiles = await profileApi.list();
			} catch (profileRequestError) {
				restoredProfileError = profileRequestError.message;
			}
			if (!active) return;
			setAccount(restoredSession.account);
			setProfiles(restoredProfiles);
			setAuthError("");
			setProfileError(restoredProfileError);
			setBootstrapping(false);
		};
		restore();
		return () => {
			active = false;
		};
	}, []);

	const activeProfile = profiles?.find((profile) => String(profile._id) === selectedProfileId);

	useEffect(() => {
		if (profiles === null) return;
		if (selectedProfileId && !activeProfile) {
			localStorage.removeItem("pman-profile-id");
			setProfileToken("");
			setSelectedProfileId("");
		}
	}, [activeProfile, profiles, selectedProfileId]);

	const login = async (email, password) => {
		try {
			setAuthLoading(true);
			setAuthError("");
			const result = await authApi.login(email, password);
			setSessionToken(result.token);
			let discoveredProfiles = [];
			try {
				setProfileError("");
				discoveredProfiles = await profileApi.list();
			} catch (profileRequestError) {
				setProfileError(profileRequestError.message);
			}
			setProfiles(discoveredProfiles);
			setAccount(result.account);
			const own = discoveredProfiles.find((profile) => profile.email === result.account.email);
			if (own) await selectProfile(own);
		} catch (error) {
			setAuthError(error.message);
		} finally {
			setAuthLoading(false);
		}
	};

	const logout = async () => {
		try {
			if (hasSessionToken()) await authApi.logout();
		} catch {}
		setProfileToken("");
		setSessionToken("");
		localStorage.removeItem("pman-profile-id");
		setSelectedProfileId("");
		setSwitchingFrom("");
		setAccount(null);
		setProfiles(null);
		setAuthError("");
	};

	const selectProfile = async (profile) => {
		try {
			setProfileError("");
			const result = await authApi.switchProfile(profile._id);
			setProfileToken(result.token);
			localStorage.setItem("pman-profile-id", profile._id);
			setSelectedProfileId(String(profile._id));
			setSwitchingFrom("");
		} catch (error) {
			setProfileError(error.message);
		}
	};

	if (bootstrapping) return <AppBootScreen />;
	if (!account) return <WorkspaceLogin error={authError} loading={authLoading} onLogin={login} />;
	if (activeProfile) {
		return (
			<PManWorkspace
				activeProfile={activeProfile}
				key={activeProfile._id}
				onLogout={logout}
				onSwitchProfile={() => {
					setSwitchingFrom(selectedProfileId);
					localStorage.removeItem("pman-profile-id");
					setProfileToken("");
					setSelectedProfileId("");
				}}
			/>
		);
	}
	return (
		<ProfilePicker
			error={profileError}
			loading={profiles === null}
			onLogout={logout}
			onRetry={loadProfiles}
			profiles={(profiles || []).filter((profile) => String(profile._id) !== switchingFrom)}
			onSelect={selectProfile}
			switchingFrom={profiles?.find((profile) => String(profile._id) === switchingFrom)}
		/>
	);
}
