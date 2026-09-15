import { Router } from "express";
import { listProfiles, setActiveEnvironment } from "./profile.controller.js";

export const profileRouter = Router();

profileRouter.get("/", listProfiles);
profileRouter.patch("/active-environment", setActiveEnvironment);
