import { Run } from "./models/run.model.js";

export const runRepository = {
	async create(data) {
		const run = new Run(data);
		return run.save();
	},

	async findById(id, profileId) {
		return Run.findOne({ _id: id, profileId }).lean();
	},

	async update(id, profileId, data) {
		return Run.findOneAndUpdate({ _id: id, profileId }, { $set: data }, { new: true }).lean();
	},

	async listByProfile(profileId, { limit = 20 } = {}) {
		return Run.find({ profileId }).sort({ createdAt: -1 }).limit(limit).lean();
	},
};
