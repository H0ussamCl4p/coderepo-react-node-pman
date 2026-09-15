import { z } from "zod";
import { environmentService } from "./environment.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const variableItemSchema = z.object({
	key: z.string().min(1),
	value: z.string().optional(),
	enabled: z.boolean().optional(),
	isSecret: z.boolean().optional(),
});

const createEnvironmentSchema = z.object({
	name: z.string().min(1).max(120),
	variables: z.array(variableItemSchema).optional(),
});

const updateEnvironmentSchema = z.object({
	name: z.string().min(1).max(120).optional(),
	variables: z.array(variableItemSchema).optional(),
});

const paramsWithIdSchema = z.object({
	id: z.string().regex(objectIdRegex, "Invalid environment ID."),
});

export async function listEnvironments(req, res, next) {
	try {
		const envs = await environmentService.listEnvironments(req.profileId);
		res.json({ data: envs });
	} catch (error) {
		next(error);
	}
}

export async function createEnvironment(req, res, next) {
	try {
		const data = createEnvironmentSchema.parse(req.body);
		const created = await environmentService.createEnvironment(req.profileId, data);
		res.status(201).json({ data: created });
	} catch (error) {
		next(error);
	}
}

export async function updateEnvironment(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const data = updateEnvironmentSchema.parse(req.body);
		const updated = await environmentService.updateEnvironment(id, req.profileId, data);
		res.json({ data: updated });
	} catch (error) {
		next(error);
	}
}

export async function deleteEnvironment(req, res, next) {
	try {
		const { id } = paramsWithIdSchema.parse(req.params);
		const deleted = await environmentService.deleteEnvironment(id, req.profileId);
		res.json({ data: deleted, message: "Environment deleted successfully." });
	} catch (error) {
		next(error);
	}
}
