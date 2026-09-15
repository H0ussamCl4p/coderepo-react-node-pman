import { Router } from "express";
import { executeRequest, listHistory, deleteHistoryItem, clearHistory } from "./executions.controller.js";

export const executionsRouter = Router();

executionsRouter.post("/run", executeRequest);
executionsRouter.get("/history", listHistory);
executionsRouter.delete("/history", clearHistory);
executionsRouter.delete("/history/:id", deleteHistoryItem);
