import mongoose from "mongoose";

const checkResultSchema = new mongoose.Schema(
	{
		type: { type: String, required: true },
		property: { type: String, default: "" },
		expectedValue: { type: String, required: true },
		actualValue: { type: String, default: "" },
		passed: { type: Boolean, required: true },
		message: { type: String, default: "" },
	},
	{ _id: false },
);

const executionSchema = new mongoose.Schema(
	{
		profileId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Profile",
			required: true,
			index: true,
		},
		requestId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "SavedRequest",
			default: null,
			index: true,
		},
		requestName: { type: String, default: "Ad-hoc Request", trim: true },
		requestSnapshot: {
			method: { type: String, required: true },
			url: { type: String, required: true },
			headers: { type: mongoose.Schema.Types.Mixed, default: {} },
			body: { type: String, default: "" },
			bodyMode: { type: String, default: "none" },
		},
		responseSnapshot: {
			status: { type: Number, default: 0 },
			statusText: { type: String, default: "" },
			headers: { type: mongoose.Schema.Types.Mixed, default: {} },
			body: { type: String, default: "" },
			contentType: { type: String, default: "" },
			isJson: { type: Boolean, default: false },
		},
		durationMs: { type: Number, default: 0 },
		sizeBytes: { type: Number, default: 0 },
		checkResults: { type: [checkResultSchema], default: [] },
		error: { type: String, default: null },
	},
	{ timestamps: true, versionKey: false },
);

executionSchema.index({ profileId: 1, createdAt: -1 });

export const Execution = mongoose.model("Execution", executionSchema);
