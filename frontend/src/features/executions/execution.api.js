import { request } from "../../shared/api/client.js";

export const executionApi = {
	send: (requestData, environmentId) =>
		request("/executions/run", {
			method: "POST",
			body: JSON.stringify({ requestData, environmentId }),
		}),
	listHistory: (limit = 50, skip = 0) => request(`/executions/history?limit=${limit}&skip=${skip}`),
	deleteHistory: (id) => request(`/executions/history/${id}`, { method: "DELETE" }),
	clearHistory: () => request("/executions/history", { method: "DELETE" }),
};
