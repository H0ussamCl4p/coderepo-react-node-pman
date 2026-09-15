import { z } from "zod";
import { runService } from "./run.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const startRunSchema = z.object({
	collectionId: z.string().regex(objectIdRegex, "Invalid collection ID."),
	folderId: z.string().regex(objectIdRegex, "Invalid folder ID.").optional().nullable(),
	environmentId: z.string().regex(objectIdRegex, "Invalid environment ID.").optional().nullable(),
});

const paramsWithIdSchema = z
	.object({
		id: z.string().regex(objectIdRegex, "Invalid run ID."),
	})
	.strict();

export async function startRun(req, res, next) {
	try {
		const data = startRunSchema.parse(req.body);
		const run = await runService.startRun({
			...data,
			profileId: req.profileId,
		});
		res.status(201).json({ data: run });
	} catch (error) {
		next(error);
	}
}

export async function getRun(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const run = await runService.getRunById(id, req.profileId);
		res.json({ data: run });
	} catch (error) {
		next(error);
	}
}

export async function cancelRun(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const run = await runService.cancelRun(id, req.profileId);
		res.json({ data: run, message: "Run cancelled." });
	} catch (error) {
		next(error);
	}
}
