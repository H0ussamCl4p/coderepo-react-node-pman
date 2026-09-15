import { Router } from "express";
import { listEnvironments, createEnvironment, updateEnvironment, deleteEnvironment } from "./environment.controller.js";

export const environmentRouter = Router();

environmentRouter.get("/", listEnvironments);
environmentRouter.post("/", createEnvironment);
environmentRouter.patch("/:id", updateEnvironment);
environmentRouter.delete("/:id", deleteEnvironment);
