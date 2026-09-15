import { requestRepository } from "./request.repository.js";
import { collectionRepository } from "../collections/collection.repository.js";
import { AppError } from "../../shared/errors/app-error.js";

export const requestService = {
	async createRequest(profileId, data) {
		if (!data.name?.trim()) throw new AppError(400, "VALIDATION_FAILED", "Request name is required.");
		if (!data.collectionId) throw new AppError(400, "VALIDATION_FAILED", "Collection ID is required.");

		const col = await collectionRepository.findById(data.collectionId, profileId);
		if (!col) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found.");

		if (data.folderId) {
			const folder = await collectionRepository.findFolderById(data.folderId, profileId);
			if (!folder) throw new AppError(404, "FOLDER_NOT_FOUND", "Folder not found.");
		}

		return requestRepository.create({
			...data,
			name: data.name.trim(),
			profileId,
		});
	},

	async updateRequest(id, profileId, data) {
		const existing = await requestRepository.findById(id, profileId);
		if (!existing) throw new AppError(404, "REQUEST_NOT_FOUND", "Saved request not found.");

		if (data.collectionId && String(data.collectionId) !== String(existing.collectionId)) {
			const col = await collectionRepository.findById(data.collectionId, profileId);
			if (!col) throw new AppError(404, "COLLECTION_NOT_FOUND", "Target collection not found.");
		}

		if (data.folderId) {
			const folder = await collectionRepository.findFolderById(data.folderId, profileId);
			if (!folder) throw new AppError(404, "FOLDER_NOT_FOUND", "Target folder not found.");
		}

		const updated = await requestRepository.update(id, profileId, data);
		return updated;
	},

	async deleteRequest(id, profileId) {
		const deleted = await requestRepository.delete(id, profileId);
		if (!deleted) throw new AppError(404, "REQUEST_NOT_FOUND", "Saved request not found.");
		return deleted;
	},

	async duplicateRequest(id, profileId) {
		const original = await requestRepository.findById(id, profileId);
		if (!original) throw new AppError(404, "REQUEST_NOT_FOUND", "Saved request not found.");

		const newReq = await requestRepository.create({
			...original,
			_id: undefined,
			name: `${original.name} (Copy)`,
			profileId,
		});
		return newReq;
	},
};
