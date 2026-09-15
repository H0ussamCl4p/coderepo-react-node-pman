import { request } from "../../shared/api/client.js";

export const runApi = {
	start: ({ collectionId, folderId, environmentId }) =>
		request("/runs", {
			method: "POST",
			body: JSON.stringify({ collectionId, folderId, environmentId }),
		}),
	get: (id) => request(`/runs/${id}`),
	cancel: (id) => request(`/runs/${id}/cancel`, { method: "POST" }),
};
