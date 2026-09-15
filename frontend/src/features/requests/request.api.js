import { request } from "../../shared/api/client.js";

export const requestApi = {
	create: (data) => request("/requests", { method: "POST", body: JSON.stringify(data) }),
	update: (id, data) => request(`/requests/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
	delete: (id) => request(`/requests/${id}`, { method: "DELETE" }),
	duplicate: (id) => request(`/requests/${id}/duplicate`, { method: "POST" }),
};
