import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { authRouter } from "./features/auth/auth.routes.js";
import { profileRouter } from "./features/profiles/profile.routes.js";
import { collectionRouter } from "./features/collections/collection.routes.js";
import { savedRequestRouter } from "./features/requests/request.routes.js";
import { environmentRouter } from "./features/environments/environment.routes.js";
import { executionsRouter } from "./features/executions/executions.routes.js";
import { runRouter } from "./features/runs/run.routes.js";
import { demoRouter } from "./features/demo/demo.routes.js";
import { errorHandler, notFoundHandler } from "./shared/middleware/error-handler.js";
import { resolveProfileContext } from "./shared/middleware/profile-context.js";
import { requireWorkspaceAuth } from "./shared/middleware/auth.js";

const publicDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");

export function createApp() {
	const app = express();
	app.disable("x-powered-by");
	app.use(cors());
	app.use(express.json({ limit: "500kb" }));
	app.use(express.urlencoded({ extended: true }));
	app.use(express.static(publicDirectory));

	// Health endpoint reporting database connection status
	app.get("/api/v1/health", (request, response) => {
		const database = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
		response.status(database === "connected" ? 200 : 503).json({
			data: {
				status: database === "connected" ? "ok" : "degraded",
				database,
				app: "PMan",
				version: "1.0.0",
			},
		});
	});

	// Local demo API for self-contained testing, mocking, and assertions (no session auth required)
	app.use("/api/v1/demo", demoRouter);

	// Authentication routes
	app.use("/api/v1/auth", authRouter);

	// Profile selection routes (requires workspace auth token)
	app.use("/api/v1/profiles", requireWorkspaceAuth, profileRouter);

	// Scoped API routes (requires workspace auth AND selected active profile)
	const scopedApi = express.Router();
	scopedApi.use(requireWorkspaceAuth, resolveProfileContext);

	scopedApi.use("/collections", collectionRouter);
	scopedApi.use("/requests", savedRequestRouter);
	scopedApi.use("/environments", environmentRouter);
	scopedApi.use("/executions", executionsRouter);
	scopedApi.use("/runs", runRouter);

	app.use("/api/v1", scopedApi);

	app.use(notFoundHandler);
	app.use(errorHandler);
	return app;
}
