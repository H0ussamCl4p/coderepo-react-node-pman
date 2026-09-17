import { z } from "zod";
import { executionsService } from "./executions.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const listHistoryQuerySchema = z.object({
	limit: z
		.string()
		.regex(/^\d+$/)
		.transform((v) => parseInt(v, 10))
		.refine((v) => v >= 1 && v <= 200, "Limit must be between 1 and 200.")
		.optional(),
	skip: z
		.string()
		.regex(/^\d+$/)
		.transform((v) => parseInt(v, 10))
		.refine((v) => v >= 0, "Skip must be non-negative.")
		.optional(),
});

const paramsWithIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid execution ID."),
	})
	.strict();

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

const requestDataSchema = z.object({
	method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]),
	url: z.string().min(1),
	name: z.string().max(200).optional(),
	queryParams: z.array(keyValRowSchema).optional(),
	headers: z.array(keyValRowSchema).optional(),
	body: requestBodySchema.optional(),
	targetAuth: requestAuthSchema.optional(),
	checks: z.array(checkItemSchema).optional(),
	collectionId: z.string().regex(objectIdRegex, "Invalid collection ID.").optional().nullable(),
	requestId: z.string().regex(objectIdRegex, "Invalid request ID.").optional().nullable(),
});

const executeRequestSchema = z.object({
	requestData: requestDataSchema,
	environmentId: z.string().regex(objectIdRegex, "Invalid environment ID.").optional().nullable(),
});

export async function executeRequest(req, res, next) {
	try {
		const parsed = executeRequestSchema.parse(req.body);
		const result = await executionsService.executeAndRecord({
			profileId: req.profileId,
			requestData: parsed.requestData,
			environmentId: parsed.environmentId,
		});
		res.json({ data: result });
	} catch (error) {
		next(error);
	}
}

export async function listHistory(req, res, next) {
	try {
		const queryParams = listHistoryQuerySchema.parse(req.query);
		const limit = queryParams.limit || 50;
		const skip = queryParams.skip || 0;
		const result = await executionsService.listHistory(req.profileId, { limit, skip });
		res.json({ data: result.items, total: result.total });
	} catch (error) {
		next(error);
	}
}

export async function deleteHistoryItem(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const item = await executionsService.deleteHistoryItem(id, req.profileId);
		res.json({ data: item, message: "History entry deleted." });
	} catch (error) {
		next(error);
	}
}

export async function clearHistory(req, res, next) {
	try {
		await executionsService.clearHistory(req.profileId);
		res.json({ message: "History cleared successfully." });
	} catch (error) {
		next(error);
	}
}
