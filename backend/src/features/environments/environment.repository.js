import { Environment } from "./models/environment.model.js";

export const environmentRepository = {
	async listByProfile(profileId) {
		return Environment.find({ profileId }).sort({ isDefault: -1, name: 1 }).lean();
	},

	async create(data) {
		const env = new Environment(data);
		return env.save();
	},

	async update(id, profileId, data) {
		return Environment.findOneAndUpdate({ _id: id, profileId }, { $set: data }, { new: true }).lean();
	},

	async delete(id, profileId) {
		return Environment.findOneAndDelete({ _id: id, profileId }).lean();
	},
};
