import { z } from "zod";
import { requestService } from "./request.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const keyValRowSchema = z.object({
	key: z.string().optional(),
	value: z.string().optional(),
	enabled: z.boolean().optional(),
	description: z.string().optional(),
});

const checkItemSchema = z.object({
	type: z.enum(["statusCode", "maxLatency", "jsonBodyKey"]),
	property: z.string().optional(),
	expectedValue: z.string(),
	enabled: z.boolean().optional(),
});

const requestAuthSchema = z.object({
	type: z.enum(["inherit", "none", "bearer", "basic", "apiKey"]).optional(),
	bearerToken: z.string().optional(),
	basicUsername: z.string().optional(),
	basicPassword: z.string().optional(),
	apiKeyKey: z.string().optional(),
	apiKeyValue: z.string().optional(),
	apiKeyAddTo: z.enum(["header", "query"]).optional(),
});

const requestBodySchema = z.object({
	mode: z.enum(["none", "json", "urlencoded", "raw"]).optional(),
	raw: z.string().optional(),
	urlencoded: z.array(keyValRowSchema).optional(),
});

const createRequestSchema = z.object({
	name: z.string().min(1).max(140),
	description: z.string().max(500).optional(),
	collectionId: z.string().regex(objectIdRegex, "Invalid collection ID."),
	folderId: z.string().regex(objectIdRegex, "Invalid folder ID.").optional().nullable(),
	method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).optional(),
	url: z.string().optional(),
	queryParams: z.array(keyValRowSchema).optional(),
	headers: z.array(keyValRowSchema).optional(),
	body: requestBodySchema.optional(),
	targetAuth: requestAuthSchema.optional(),
	checks: z.array(checkItemSchema).optional(),
});

const updateRequestSchema = z.object({
	name: z.string().min(1).max(140).optional(),
	description: z.string().max(500).optional(),
	collectionId: z.string().regex(objectIdRegex, "Invalid collection ID.").optional(),
	folderId: z.string().regex(objectIdRegex, "Invalid folder ID.").optional().nullable(),
	method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).optional(),
	url: z.string().optional(),
	queryParams: z.array(keyValRowSchema).optional(),
	headers: z.array(keyValRowSchema).optional(),
	body: requestBodySchema.optional(),
	targetAuth: requestAuthSchema.optional(),
	checks: z.array(checkItemSchema).optional(),
	sortOrder: z.number().optional(),
});

const paramsWithIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid request ID."),
	})
	.strict();

export async function createRequest(req, res, next) {
	try {
		const data = createRequestSchema.parse(req.body);
		const created = await requestService.createRequest(req.profileId, data);
		res.status(201).json({ data: created });
	} catch (error) {
		next(error);
	}
}

export async function updateRequest(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const data = updateRequestSchema.parse(req.body);
		const updated = await requestService.updateRequest(id, req.profileId, data);
		res.json({ data: updated });
	} catch (error) {
		next(error);
	}
}

export async function deleteRequest(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const deleted = await requestService.deleteRequest(id, req.profileId);
		res.json({ data: deleted, message: "Saved request deleted." });
	} catch (error) {
		next(error);
	}
}

export async function duplicateRequest(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const duplicated = await requestService.duplicateRequest(id, req.profileId);
		res.status(201).json({ data: duplicated, message: "Saved request duplicated." });
	} catch (error) {
		next(error);
	}
}
