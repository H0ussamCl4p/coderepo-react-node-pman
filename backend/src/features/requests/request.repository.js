import { SavedRequest } from "./models/request.model.js";

export const requestRepository = {
	async listByCollection(collectionId, profileId) {
		return SavedRequest.find({ collectionId, profileId }).sort({ sortOrder: 1, name: 1 }).lean();
	},

	async findById(id, profileId) {
		return SavedRequest.findOne({ _id: id, profileId }).lean();
	},

	async create(data) {
		const req = new SavedRequest(data);
		return req.save();
	},

	async update(id, profileId, data) {
		return SavedRequest.findOneAndUpdate({ _id: id, profileId }, { $set: data }, { new: true }).lean();
	},

	async delete(id, profileId) {
		return SavedRequest.findOneAndDelete({ _id: id, profileId }).lean();
	},
};
