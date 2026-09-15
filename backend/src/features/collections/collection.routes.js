import { Router } from "express";
import {
	getTree,
	createCollection,
	updateCollection,
	deleteCollection,
	duplicateCollection,
	createFolder,
	updateFolder,
	deleteFolder,
} from "./collection.controller.js";

export const collectionRouter = Router();

collectionRouter.get("/tree", getTree);
collectionRouter.post("/", createCollection);
collectionRouter.patch("/:id", updateCollection);
collectionRouter.delete("/:id", deleteCollection);
collectionRouter.post("/:id/duplicate", duplicateCollection);

// Folders
collectionRouter.post("/:id/folders", createFolder);
collectionRouter.patch("/:id/folders/:folderId", updateFolder);
collectionRouter.delete("/:id/folders/:folderId", deleteFolder);
