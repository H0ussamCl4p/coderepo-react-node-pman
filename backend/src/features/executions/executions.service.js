import { executionsRepository } from "./executions.repository.js";
import { executeHttpRequest } from "./services/http-executor.service.js";
import { Environment } from "../environments/models/environment.model.js";
import { Collection } from "../collections/models/collection.model.js";
import { Profile } from "../profiles/profile.model.js";
import { AppError } from "../../shared/errors/app-error.js";

export const executionsService = {
	async executeAndRecord({ profileId, requestData, environmentId }) {
		// 1. Resolve environment variables
		let envVariables = [];
		let selectedEnvId = environmentId;

		if (!selectedEnvId) {
			const profile = await Profile.findById(profileId).lean();
			selectedEnvId = profile?.activeEnvironmentId;
		}

		if (selectedEnvId) {
			const env = await Environment.findOne({ _id: selectedEnvId, profileId }).lean();
			if (env) {
				envVariables = env.variables || [];
			}
		}

		// 2. Resolve Target Auth inheritance if collectionId is provided and auth is "inherit"
		let targetAuth = requestData.targetAuth || { type: "inherit" };
		if (targetAuth.type === "inherit" && requestData.collectionId) {
			const col = await Collection.findOne({ _id: requestData.collectionId, profileId }).lean();
			if (col && col.auth && col.auth.type !== "none") {
				targetAuth = col.auth;
			} else {
				targetAuth = { type: "none" };
			}
		}

		// 3. Dispatch HTTP Execution
		const result = await executeHttpRequest({
			method: requestData.method || "GET",
			url: requestData.url || "",
			queryParams: requestData.queryParams || [],
			headers: requestData.headers || [],
			body: requestData.body || {},
			targetAuth,
			checks: requestData.checks || [],
			environmentVariables: envVariables,
		});

		// 4. Persist execution history snapshot
		const executionDoc = await executionsRepository.create({
			profileId,
			requestId: requestData.requestId || null,
			requestName: requestData.name || "Ad-hoc Request",
			requestSnapshot: result.requestSnapshot,
			responseSnapshot: {
				status: result.status,
				statusText: result.statusText,
				headers: result.responseHeaders,
				body: result.responseText,
				contentType: result.responseHeaders?.["content-type"] || "",
				isJson: result.isJson,
			},
			durationMs: result.durationMs,
			sizeBytes: result.sizeBytes,
			checkResults: result.checkResults,
			error: result.error || null,
		});

		return {
			execution: executionDoc,
			result,
		};
	},

	async listHistory(profileId, { limit = 50, skip = 0 } = {}) {
		const items = await executionsRepository.listByProfile(profileId, { limit, skip });
		const total = await executionsRepository.countByProfile(profileId);
		return { items, total };
	},

	async deleteHistoryItem(id, profileId) {
		const item = await executionsRepository.deleteById(id, profileId);
		if (!item) {
			throw new AppError(404, "EXECUTION_NOT_FOUND", "Execution history entry not found.");
		}
		return item;
	},

	async clearHistory(profileId) {
		return executionsRepository.clearAll(profileId);
	},
};
