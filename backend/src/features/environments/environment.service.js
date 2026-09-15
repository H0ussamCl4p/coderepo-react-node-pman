import { environmentRepository } from "./environment.repository.js";
import { Profile } from "../profiles/profile.model.js";
import { AppError } from "../../shared/errors/app-error.js";

export const environmentService = {
	async listEnvironments(profileId) {
		return environmentRepository.listByProfile(profileId);
	},

	async createEnvironment(profileId, data) {
		if (!data.name?.trim()) throw new AppError(400, "VALIDATION_FAILED", "Environment name is required.");
		return environmentRepository.create({
			name: data.name.trim(),
			variables: Array.isArray(data.variables) ? data.variables : [],
			isDefault: Boolean(data.isDefault),
			profileId,
		});
	},

	async updateEnvironment(id, profileId, data) {
		const update = {};
		if (data.name !== undefined) {
			if (!data.name.trim()) throw new AppError(400, "VALIDATION_FAILED", "Environment name cannot be empty.");
			update.name = data.name.trim();
		}
		if (data.variables !== undefined) {
			update.variables = Array.isArray(data.variables) ? data.variables : [];
		}
		if (data.isDefault !== undefined) {
			update.isDefault = Boolean(data.isDefault);
		}

		const updated = await environmentRepository.update(id, profileId, update);
		if (!updated) throw new AppError(404, "ENVIRONMENT_NOT_FOUND", "Environment not found.");
		return updated;
	},

	async deleteEnvironment(id, profileId) {
		const deleted = await environmentRepository.delete(id, profileId);
		if (!deleted) throw new AppError(404, "ENVIRONMENT_NOT_FOUND", "Environment not found.");

		// Clear activeEnvironmentId from profile if it was this one
		await Profile.updateOne({ _id: profileId, activeEnvironmentId: id }, { $set: { activeEnvironmentId: null } });

		return deleted;
	},
};
