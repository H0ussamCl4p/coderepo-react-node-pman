import { Router } from "express";
import { resolveProfileContext } from "../../shared/middleware/profile-context.js";
import { listProfiles, setActiveEnvironment } from "./profile.controller.js";

export const profileRouter = Router();

// Listing profiles must stay reachable with only a workspace token, since it is
// how a profile gets chosen in the first place.
profileRouter.get("/", listProfiles);
profileRouter.patch("/active-environment", resolveProfileContext, setActiveEnvironment);
