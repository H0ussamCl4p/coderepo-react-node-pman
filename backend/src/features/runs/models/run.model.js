import mongoose from "mongoose";

const runResultItemSchema = new mongoose.Schema(
	{
		requestId: { type: mongoose.Schema.Types.ObjectId, ref: "SavedRequest" },
		requestName: { type: String, required: true },
		method: { type: String, required: true },
		url: { type: String, required: true },
		status: { type: Number, default: 0 },
		durationMs: { type: Number, default: 0 },
		passed: { type: Boolean, default: true },
		checkResults: { type: [mongoose.Schema.Types.Mixed], default: [] },
		error: { type: String, default: null },
	},
	{ _id: false },
);

const runSchema = new mongoose.Schema(
	{
		profileId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Profile",
			required: true,
			index: true,
		},
		collectionId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Collection",
			required: true,
			index: true,
		},
		folderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Folder",
			default: null,
		},
		environmentId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Environment",
			default: null,
		},
		status: {
			type: String,
			enum: ["running", "completed", "cancelled", "failed"],
			default: "running",
			index: true,
		},
		totalRequests: { type: Number, default: 0 },
		completedRequests: { type: Number, default: 0 },
		passedChecks: { type: Number, default: 0 },
		failedChecks: { type: Number, default: 0 },
		results: { type: [runResultItemSchema], default: [] },
	},
	{ timestamps: true, versionKey: false },
);

runSchema.index({ profileId: 1, createdAt: -1 });

export const Run = mongoose.model("Run", runSchema);
