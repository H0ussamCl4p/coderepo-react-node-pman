import { z } from "zod";
import { collectionService } from "./collection.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const targetAuthSchema = z.object({
	type: z.enum(["none", "bearer", "basic", "apiKey"]).optional(),
	bearerToken: z.string().optional(),
	basicUsername: z.string().optional(),
	basicPassword: z.string().optional(),
	apiKeyKey: z.string().optional(),
	apiKeyValue: z.string().optional(),
	apiKeyAddTo: z.enum(["header", "query"]).optional(),
});

const createCollectionSchema = z.object({
	name: z.string().min(1).max(120),
	description: z.string().max(500).optional(),
	auth: targetAuthSchema.optional(),
});

const updateCollectionSchema = z.object({
	name: z.string().min(1).max(120).optional(),
	description: z.string().max(500).optional(),
	auth: targetAuthSchema.optional(),
	sortOrder: z.number().optional(),
});

const paramsWithIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid collection ID."),
	})
	.strict();

const paramsWithFolderIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid collection ID."),
		folderId: z.string().regex(objectIdRegex, "Invalid folder ID."),
	})
	.strict();

const createFolderSchema = z.object({
	name: z.string().min(1).max(120),
	parentFolderId: z.string().regex(objectIdRegex, "Invalid parent folder ID.").optional(),
});

const updateFolderSchema = z.object({
	name: z.string().min(1).max(120).optional(),
	parentFolderId: z.string().regex(objectIdRegex, "Invalid parent folder ID.").optional(),
	sortOrder: z.number().optional(),
});

export async function getTree(req, res, next) {
	try {
		const tree = await collectionService.getFullTree(req.profileId);
		res.json({ data: tree });
	} catch (error) {
		next(error);
	}
}

export async function createCollection(req, res, next) {
	try {
		const data = createCollectionSchema.parse(req.body);
		const created = await collectionService.createCollection({
			...data,
			profileId: req.profileId,
		});
		res.status(201).json({ data: created });
	} catch (error) {
		next(error);
	}
}

export async function updateCollection(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const data = updateCollectionSchema.parse(req.body);
		const updated = await collectionService.updateCollection(id, req.profileId, data);
		res.json({ data: updated });
	} catch (error) {
		next(error);
	}
}

export async function deleteCollection(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const deleted = await collectionService.deleteCollection(id, req.profileId);
		res.json({ data: deleted, message: "Collection deleted successfully." });
	} catch (error) {
		next(error);
	}
}

export async function duplicateCollection(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const duplicated = await collectionService.duplicateCollection(id, req.profileId);
		res.status(201).json({ data: duplicated, message: "Collection duplicated successfully." });
	} catch (error) {
		next(error);
	}
}

// Folders
export async function createFolder(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const data = createFolderSchema.parse(req.body);
		const folder = await collectionService.createFolder({
			...data,
			collectionId: id,
			profileId: req.profileId,
		});
		res.status(201).json({ data: folder });
	} catch (error) {
		next(error);
	}
}

export async function updateFolder(req, res, next) {
	try {
		const { id, folderId } = paramsWithFolderIdSchema.parse(req.params);
		const data = updateFolderSchema.parse(req.body);
		const updated = await collectionService.updateFolder(folderId, req.profileId, data);
		res.json({ data: updated });
	} catch (error) {
		next(error);
	}
}

export async function deleteFolder(req, res, next) {
	try {
		const { id, folderId } = paramsWithFolderIdSchema.parse(req.params);
		const deleted = await collectionService.deleteFolder(folderId, req.profileId);
		res.json({ data: deleted, message: "Folder deleted successfully." });
	} catch (error) {
		next(error);
	}
}
