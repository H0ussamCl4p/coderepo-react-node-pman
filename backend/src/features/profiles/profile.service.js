import { profileRepository } from "./profile.repository.js";

export const profileService = {
	async findProfileById(id) {
		return profileRepository.findById(id);
	},

	async listProfilesForAccount(account) {
		return profileRepository.findProfilesByIds(account.allowedProfileIds);
	},

	async setActiveEnvironment(profileId, environmentId) {
		return profileRepository.updateActiveEnvironment(profileId, environmentId);
	},
};
