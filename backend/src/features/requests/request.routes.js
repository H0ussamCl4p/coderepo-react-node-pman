import { Router } from "express";
import { createRequest, updateRequest, deleteRequest, duplicateRequest } from "./request.controller.js";

export const savedRequestRouter = Router();

savedRequestRouter.post("/", createRequest);
savedRequestRouter.patch("/:id", updateRequest);
savedRequestRouter.delete("/:id", deleteRequest);
savedRequestRouter.post("/:id/duplicate", duplicateRequest);
