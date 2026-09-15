import { collectionRepository } from "./collection.repository.js";
import { SavedRequest } from "../requests/models/request.model.js";
import { AppError } from "../../shared/errors/app-error.js";

export const collectionService = {
	async createCollection({ name, description = "", auth, profileId }) {
		if (!name?.trim()) {
			throw new AppError(400, "VALIDATION_FAILED", "Collection name is required.");
		}
		const count = await collectionRepository.listByProfile(profileId);
		return collectionRepository.create({
			name: name.trim(),
			description: description.trim(),
			auth: auth || { type: "none" },
			profileId,
			sortOrder: count.length,
		});
	},

	async updateCollection(id, profileId, data) {
		const update = {};
		if (data.name !== undefined) {
			if (!data.name.trim()) throw new AppError(400, "VALIDATION_FAILED", "Name cannot be empty.");
			update.name = data.name.trim();
		}
		if (data.description !== undefined) update.description = data.description.trim();
		if (data.auth !== undefined) update.auth = data.auth;
		if (data.sortOrder !== undefined) update.sortOrder = Number(data.sortOrder);

		const updated = await collectionRepository.update(id, profileId, update);
		if (!updated) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");
		return updated;
	},

	async deleteCollection(id, profileId) {
		const col = await collectionRepository.delete(id, profileId);
		if (!col) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");
		// Cascade delete folders & saved requests
		await collectionRepository.deleteFoldersByCollection(id, profileId);
		await collectionRepository.deleteRequestsByCollection(id, profileId);
		return col;
	},

	async duplicateCollection(id, profileId) {
		const original = await collectionRepository.findById(id, profileId);
		if (!original) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");

		const newCol = await collectionRepository.create({
			name: `${original.name} (Copy)`,
			description: original.description,
			auth: original.auth,
			profileId,
			sortOrder: original.sortOrder + 1,
		});

		// Map old folder IDs to new folder IDs for proper hierarchy
		const oldFolders = await collectionRepository.listFoldersByCollection(id, profileId);
		const folderIdMap = new Map();

		for (const folder of oldFolders) {
			const newFolder = await collectionRepository.createFolder({
				name: folder.name,
				collectionId: newCol._id,
				parentFolderId: null, // will update nested once all created
				profileId,
				sortOrder: folder.sortOrder,
			});
			folderIdMap.set(String(folder._id), newFolder._id);
		}

		// Link parent folders
		for (const folder of oldFolders) {
			if (folder.parentFolderId && folderIdMap.has(String(folder.parentFolderId))) {
				const newFolderId = folderIdMap.get(String(folder._id));
				const newParentId = folderIdMap.get(String(folder.parentFolderId));
				await collectionRepository.updateFolder(newFolderId, profileId, { parentFolderId: newParentId });
			}
		}

		// Duplicate all requests
		const oldRequests = await SavedRequest.find({ collectionId: id, profileId }).lean();
		for (const req of oldRequests) {
			const targetFolderId = req.folderId && folderIdMap.has(String(req.folderId)) ? folderIdMap.get(String(req.folderId)) : null;

			const newReq = new SavedRequest({
				...req,
				_id: undefined,
				name: req.name,
				collectionId: newCol._id,
				folderId: targetFolderId,
				profileId,
			});
			await newReq.save();
		}

		return newCol;
	},

	// Folder operations
	async createFolder({ name, collectionId, parentFolderId = null, profileId }) {
		if (!name?.trim()) throw new AppError(400, "VALIDATION_FAILED", "Folder name is required.");
		const col = await collectionRepository.findById(collectionId, profileId);
		if (!col) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");

		if (parentFolderId) {
			const parent = await collectionRepository.findFolderById(parentFolderId, profileId);
			if (!parent) throw new AppError(404, "PARENT_NOT_FOUND", "Parent folder not found.");
		}

		return collectionRepository.createFolder({
			name: name.trim(),
			collectionId,
			parentFolderId: parentFolderId || null,
			profileId,
		});
	},

	async updateFolder(id, profileId, data) {
		const update = {};
		if (data.name !== undefined) {
			if (!data.name.trim()) throw new AppError(400, "VALIDATION_FAILED", "Folder name cannot be empty.");
			update.name = data.name.trim();
		}
		if (data.parentFolderId !== undefined) {
			if (data.parentFolderId && String(data.parentFolderId) === String(id)) {
				throw new AppError(400, "INVALID_HIERARCHY", "A folder cannot be its own parent.");
			}
			update.parentFolderId = data.parentFolderId || null;
		}
		if (data.sortOrder !== undefined) update.sortOrder = Number(data.sortOrder);

		const updated = await collectionRepository.updateFolder(id, profileId, update);
		if (!updated) throw new AppError(404, "FOLDER_NOT_FOUND", "Folder not found.");
		return updated;
	},

	async deleteFolder(id, profileId) {
		const folder = await collectionRepository.deleteFolder(id, profileId);
		if (!folder) throw new AppError(404, "FOLDER_NOT_FOUND", "Folder not found.");

		// Delete child folders recursively
		const children = await collectionRepository.listFoldersByProfile(profileId);
		const toDelete = [id];
		let index = 0;
		while (index < toDelete.length) {
			const currentId = toDelete[index++];
			const subFolders = children.filter((c) => String(c.parentFolderId) === String(currentId));
			for (const sub of subFolders) {
				toDelete.push(sub._id);
				await collectionRepository.deleteFolder(sub._id, profileId);
			}
		}

		// Delete requests in these folders
		for (const folderId of toDelete) {
			await collectionRepository.deleteRequestsByFolder(folderId, profileId);
		}

		return folder;
	},

	// Complete tree view for sidebar
	async getFullTree(profileId) {
		const collections = await collectionRepository.listByProfile(profileId);
		const folders = await collectionRepository.listFoldersByProfile(profileId);
		const requests = await SavedRequest.find({ profileId }).sort({ sortOrder: 1, name: 1 }).lean();

		return {
			collections,
			folders,
			requests,
		};
	},
};
