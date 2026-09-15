import mongoose from "mongoose";
import { z } from "zod";
import { demoService } from "./demo.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const createItemSchema = z.object({
	name: z.string().min(1),
	description: z.string().optional(),
	tags: z.array(z.string()).optional(),
});

const updateItemSchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().optional(),
	tags: z.array(z.string()).optional(),
});

const paramsWithIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid item ID."),
	})
	.strict();

function isValidObjectId(id) {
	return mongoose.Types.ObjectId.isValid(id);
}

export const demoController = {
	echo(req, res) {
		res.json({
			method: req.method,
			url: req.originalUrl,
			query: req.query,
			headers: req.headers,
			body: req.body,
			timestamp: new Date().toISOString(),
		});
	},

	checkAuth(req, res) {
		const authHeader = req.headers["authorization"] || "";
		const apiKeyHeader = req.headers["x-api-key"];
		const apiKeyQuery = req.query["apiKey"];

		if (authHeader.startsWith("Bearer demo-token-123")) {
			return res.json({ success: true, scheme: "bearer", message: "Successfully authenticated with Bearer token." });
		}

		if (authHeader.startsWith("Basic ")) {
			const credentials = Buffer.from(authHeader.replace("Basic ", ""), "base64").toString("utf-8");
			if (credentials === "demo:secret123") {
				return res.json({ success: true, scheme: "basic", message: "Successfully authenticated with Basic Auth." });
			}
		}

		if (apiKeyHeader === "demo-key-456" || apiKeyQuery === "demo-key-456") {
			return res.json({ success: true, scheme: "apiKey", message: "Successfully authenticated with API Key." });
		}

		return res.status(401).json({
			success: false,
			message: "Unauthorized. Provide valid credentials (Bearer demo-token-123, Basic demo:secret123, or API Key demo-key-456).",
		});
	},

	simulateStatus(req, res) {
		const code = parseInt(req.params.code, 10) || 200;
		const validCode = code >= 100 && code <= 599 ? code : 400;
		res.status(validCode).json({
			statusCode: validCode,
			message: `Simulated HTTP status response for ${validCode}`,
			timestamp: new Date().toISOString(),
		});
	},

	async simulateDelay(req, res) {
		const ms = Math.min(Math.max(parseInt(req.params.ms, 10) || 100, 0), 10000);
		await new Promise((resolve) => setTimeout(resolve, ms));
		res.json({
			delayMs: ms,
			message: `Simulated latency of ${ms}ms completed successfully.`,
			timestamp: new Date().toISOString(),
		});
	},

	async listItems(req, res, next) {
		try {
			const result = await demoService.listItems();
			res.json({ data: result.items, total: result.total });
		} catch (error) {
			next(error);
		}
	},

	async getItem(req, res, next) {
		try {
			if (!isValidObjectId(req.params.id)) {
				return res.status(404).json({ error: { code: "ITEM_NOT_FOUND", message: `Item with id ${req.params.id} was not found.` } });
			}
			const item = await demoService.getItemById(req.params.id);
			res.json({ data: item });
		} catch (error) {
			next(error);
		}
	},

	async createItem(req, res, next) {
		try {
			const data = createItemSchema.parse(req.body);
			const item = await demoService.createItem(data);
			res.status(201).json({ data: item });
		} catch (error) {
			next(error);
		}
	},

	async updateItem(req, res, next) {
		try {
			if (!isValidObjectId(req.params.id)) {
				return res.status(404).json({ error: { code: "ITEM_NOT_FOUND", message: `Item with id ${req.params.id} was not found.` } });
			}
			const data = updateItemSchema.parse(req.body);
			const item = await demoService.updateItem(req.params.id, data);
			res.json({ data: item });
		} catch (error) {
			next(error);
		}
	},

	async deleteItem(req, res, next) {
		try {
			if (!isValidObjectId(req.params.id)) {
				return res.status(404).json({ error: { code: "ITEM_NOT_FOUND", message: `Item with id ${req.params.id} was not found.` } });
			}
			const item = await demoService.deleteItem(req.params.id);
			res.json({ data: item, message: "Item deleted successfully." });
		} catch (error) {
			next(error);
		}
	},
};
