import { runRepository } from "./run.repository.js";
import { SavedRequest } from "../requests/models/request.model.js";
import { Collection } from "../collections/models/collection.model.js";
import { Environment } from "../environments/models/environment.model.js";
import { executeHttpRequest } from "../executions/services/http-executor.service.js";
import { AppError } from "../../shared/errors/app-error.js";

const activeRunControllers = new Map();

export const runService = {
	async startRun({ profileId, collectionId, folderId = null, environmentId = null }) {
		const col = await Collection.findOne({ _id: collectionId, profileId }).lean();
		if (!col) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");

		// 1. Fetch matching requests
		const query = { collectionId, profileId };
		if (folderId) {
			query.folderId = folderId;
		}
		const requests = await SavedRequest.find(query).sort({ sortOrder: 1, name: 1 }).lean();
		if (requests.length === 0) {
			throw new AppError(400, "NO_REQUESTS", "No requests found to run in this selection.");
		}

		// 2. Fetch environment variables
		let envVariables = [];
		if (environmentId) {
			const env = await Environment.findOne({ _id: environmentId, profileId }).lean();
			if (env) envVariables = env.variables || [];
		}

		// 3. Create Run record
		const runDoc = await runRepository.create({
			profileId,
			collectionId,
			folderId,
			environmentId,
			status: "running",
			totalRequests: requests.length,
			completedRequests: 0,
			passedChecks: 0,
			failedChecks: 0,
			results: [],
		});

		const runIdStr = String(runDoc._id);
		const abortController = new AbortController();
		activeRunControllers.set(runIdStr, abortController);

		// 4. Execute requests sequentially in background
		(async () => {
			let completedCount = 0;
			let totalPassedChecks = 0;
			let totalFailedChecks = 0;
			const results = [];

			try {
				for (const req of requests) {
					if (abortController.signal.aborted) {
						await runRepository.update(runDoc._id, profileId, {
							status: "cancelled",
							completedRequests: completedCount,
							passedChecks: totalPassedChecks,
							failedChecks: totalFailedChecks,
							results,
						});
						return;
					}

					// Target auth inheritance
					let targetAuth = req.targetAuth || { type: "inherit" };
					if (targetAuth.type === "inherit") {
						targetAuth = col.auth && col.auth.type !== "none" ? col.auth : { type: "none" };
					}

					const execResult = await executeHttpRequest({
						method: req.method,
						url: req.url,
						queryParams: req.queryParams,
						headers: req.headers,
						body: req.body,
						targetAuth,
						checks: req.checks,
						environmentVariables: envVariables,
						abortSignal: abortController.signal,
					});

					let passedAll = true;
					let checkPassed = 0;
					let checkFailed = 0;
					for (const c of execResult.checkResults) {
						if (c.passed) {
							checkPassed++;
						} else {
							checkFailed++;
							passedAll = false;
						}
					}
					totalPassedChecks += checkPassed;
					totalFailedChecks += checkFailed;

					completedCount++;
					results.push({
						requestId: req._id,
						requestName: req.name,
						method: req.method,
						url: execResult.requestSnapshot?.url || req.url,
						status: execResult.status,
						durationMs: execResult.durationMs,
						passed: passedAll && !execResult.error,
						checkResults: execResult.checkResults,
						error: execResult.error || null,
					});

					// Save partial progress
					await runRepository.update(runDoc._id, profileId, {
						completedRequests: completedCount,
						passedChecks: totalPassedChecks,
						failedChecks: totalFailedChecks,
						results,
					});
				}

				await runRepository.update(runDoc._id, profileId, {
					status: "completed",
					completedRequests: completedCount,
					passedChecks: totalPassedChecks,
					failedChecks: totalFailedChecks,
					results,
				});
			} catch (err) {
				await runRepository.update(runDoc._id, profileId, {
					status: "failed",
					completedRequests: completedCount,
					passedChecks: totalPassedChecks,
					failedChecks: totalFailedChecks,
					results,
				});
			} finally {
				activeRunControllers.delete(runIdStr);
			}
		})();

		return runDoc;
	},

	async getRunById(id, profileId) {
		const run = await runRepository.findById(id, profileId);
		if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Collection run not found.");
		return run;
	},

	async cancelRun(id, profileId) {
		const runIdStr = String(id);
		if (activeRunControllers.has(runIdStr)) {
			activeRunControllers.get(runIdStr).abort();
			activeRunControllers.delete(runIdStr);
		}
		const updated = await runRepository.update(id, profileId, { status: "cancelled" });
		if (!updated) throw new AppError(404, "RUN_NOT_FOUND", "Collection run not found.");
		return updated;
	},
};
