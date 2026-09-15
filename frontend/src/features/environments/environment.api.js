import { request } from "../../shared/api/client.js";

export const environmentApi = {
	list: () => request("/environments"),
	create: (data) => request("/environments", { method: "POST", body: JSON.stringify(data) }),
	update: (id, data) => request(`/environments/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
	delete: (id) => request(`/environments/${id}`, { method: "DELETE" }),
	setActive: (environmentId) =>
		request("/profiles/active-environment", {
			method: "PATCH",
			body: JSON.stringify({ environmentId }),
		}),
};
