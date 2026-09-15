import { Execution } from "./models/execution.model.js";

export const executionsRepository = {
	async create(data) {
		const execution = new Execution(data);
		return execution.save();
	},

	async listByProfile(profileId, { limit = 50, skip = 0 } = {}) {
		return Execution.find({ profileId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
	},

	async countByProfile(profileId) {
		return Execution.countDocuments({ profileId });
	},

	async findById(id, profileId) {
		return Execution.findOne({ _id: id, profileId }).lean();
	},

	async deleteById(id, profileId) {
		return Execution.findOneAndDelete({ _id: id, profileId }).lean();
	},

	async clearAll(profileId) {
		return Execution.deleteMany({ profileId });
	},
};
