import { Router } from "express";
import { startRun, getRun, cancelRun } from "./run.controller.js";

export const runRouter = Router();

runRouter.post("/", startRun);
runRouter.get("/:id", getRun);
runRouter.post("/:id/cancel", cancelRun);
