import { Collection } from "./models/collection.model.js";
import { Folder } from "./models/folder.model.js";
import { SavedRequest } from "../requests/models/request.model.js";

export const collectionRepository = {
	async listByProfile(profileId) {
		return Collection.find({ profileId }).sort({ sortOrder: 1, name: 1 }).lean();
	},

	async findById(id, profileId) {
		return Collection.findOne({ _id: id, profileId }).lean();
	},

	async create(data) {
		const col = new Collection(data);
		return col.save();
	},

	async update(id, profileId, updateData) {
		return Collection.findOneAndUpdate({ _id: id, profileId }, { $set: updateData }, { new: true }).lean();
	},

	async delete(id, profileId) {
		return Collection.findOneAndDelete({ _id: id, profileId }).lean();
	},

	// Folders
	async listFoldersByProfile(profileId) {
		return Folder.find({ profileId }).sort({ sortOrder: 1, name: 1 }).lean();
	},

	async listFoldersByCollection(collectionId, profileId) {
		return Folder.find({ collectionId, profileId }).sort({ sortOrder: 1, name: 1 }).lean();
	},

	async findFolderById(id, profileId) {
		return Folder.findOne({ _id: id, profileId }).lean();
	},

	async createFolder(data) {
		const folder = new Folder(data);
		return folder.save();
	},

	async updateFolder(id, profileId, updateData) {
		return Folder.findOneAndUpdate({ _id: id, profileId }, { $set: updateData }, { new: true }).lean();
	},

	async deleteFolder(id, profileId) {
		return Folder.findOneAndDelete({ _id: id, profileId }).lean();
	},

	async deleteFoldersByCollection(collectionId, profileId) {
		return Folder.deleteMany({ collectionId, profileId });
	},

	async deleteRequestsByCollection(collectionId, profileId) {
		return SavedRequest.deleteMany({ collectionId, profileId });
	},

	async deleteRequestsByFolder(folderId, profileId) {
		return SavedRequest.deleteMany({ folderId, profileId });
	},
};
