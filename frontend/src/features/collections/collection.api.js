import { request } from "../../shared/api/client.js";

export const collectionApi = {
	getTree: () => request("/collections/tree"),
	create: (data) => request("/collections", { method: "POST", body: JSON.stringify(data) }),
	update: (id, data) => request(`/collections/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
	delete: (id) => request(`/collections/${id}`, { method: "DELETE" }),
	duplicate: (id) => request(`/collections/${id}/duplicate`, { method: "POST" }),

	// Folders
	createFolder: (colId, data) => request(`/collections/${colId}/folders`, { method: "POST", body: JSON.stringify(data) }),
	updateFolder: (colId, folderId, data) =>
		request(`/collections/${colId}/folders/${folderId}`, { method: "PATCH", body: JSON.stringify(data) }),
	deleteFolder: (colId, folderId) => request(`/collections/${colId}/folders/${folderId}`, { method: "DELETE" }),
};
