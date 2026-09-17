import { request } from "../../shared/api/client.js";

export const executionApi = {
	// The editor model identifies a saved request as _id; the execution API expects requestId.
	send: (requestData, environmentId) =>
		request("/executions/run", {
			method: "POST",
			body: JSON.stringify({
				requestData: { ...requestData, requestId: requestData._id || null },
				environmentId,
			}),
		}),
	listHistory: (limit = 50, skip = 0) => request(`/executions/history?limit=${limit}&skip=${skip}`),
	deleteHistory: (id) => request(`/executions/history/${id}`, { method: "DELETE" }),
	clearHistory: () => request("/executions/history", { method: "DELETE" }),
};
