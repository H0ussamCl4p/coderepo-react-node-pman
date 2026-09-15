import { Profile } from "./profile.model.js";

export const profileRepository = {
	async findById(id) {
		return Profile.findById(id).lean();
	},

	async findProfilesByIds(ids) {
		return Profile.find({ _id: { $in: ids } })
			.sort({ sortOrder: 1, name: 1 })
			.lean();
	},

	async updateActiveEnvironment(profileId, environmentId) {
		return Profile.findByIdAndUpdate(profileId, { activeEnvironmentId: environmentId || null }, { new: true }).lean();
	},
};
