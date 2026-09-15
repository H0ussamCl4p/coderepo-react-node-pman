import { z } from "zod";
import { profileService } from "./profile.service.js";

const objectIdRegex = /^[a-f\d]{24}$/i;

const setActiveEnvironmentSchema = z.object({
	environmentId: z.string().regex(objectIdRegex, "Invalid environment ID.").optional().nullable(),
});

export async function listProfiles(request, response, next) {
	try {
		const profiles = await profileService.listProfilesForAccount(request.account);
		response.json({ data: profiles });
	} catch (error) {
		next(error);
	}
}

export async function setActiveEnvironment(request, response, next) {
	try {
		const data = setActiveEnvironmentSchema.parse(request.body || {});
		const updated = await profileService.setActiveEnvironment(request.profileId, data.environmentId);
		response.json({ data: updated });
	} catch (error) {
		next(error);
	}
}
