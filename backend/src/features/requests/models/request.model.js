import mongoose from "mongoose";

const keyValRowSchema = new mongoose.Schema(
	{
		key: { type: String, default: "", trim: true },
		value: { type: String, default: "" },
		enabled: { type: Boolean, default: true },
		description: { type: String, default: "", trim: true },
	},
	{ _id: false },
);

const checkItemSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			enum: ["statusCode", "maxLatency", "jsonBodyKey"],
			required: true,
		},
		property: { type: String, default: "", trim: true },
		expectedValue: { type: String, required: true },
		enabled: { type: Boolean, default: true },
	},
	{ _id: false },
);

const requestAuthSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			enum: ["inherit", "none", "bearer", "basic", "apiKey"],
			default: "inherit",
		},
		bearerToken: { type: String, default: "", trim: true },
		basicUsername: { type: String, default: "", trim: true },
		basicPassword: { type: String, default: "" },
		apiKeyKey: { type: String, default: "", trim: true },
		apiKeyValue: { type: String, default: "" },
		apiKeyAddTo: {
			type: String,
			enum: ["header", "query"],
			default: "header",
		},
	},
	{ _id: false },
);

const requestBodySchema = new mongoose.Schema(
	{
		mode: {
			type: String,
			enum: ["none", "json", "urlencoded", "raw"],
			default: "none",
		},
		raw: { type: String, default: "" },
		urlencoded: { type: [keyValRowSchema], default: [] },
	},
	{ _id: false },
);

const savedRequestSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 140 },
		description: { type: String, default: "", trim: true, maxlength: 500 },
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
			index: true,
		},
		profileId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Profile",
			required: true,
			index: true,
		},
		method: {
			type: String,
			enum: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
			default: "GET",
		},
		url: { type: String, default: "", trim: true },
		queryParams: { type: [keyValRowSchema], default: [] },
		headers: { type: [keyValRowSchema], default: [] },
		body: { type: requestBodySchema, default: () => ({ mode: "none" }) },
		targetAuth: { type: requestAuthSchema, default: () => ({ type: "inherit" }) },
		checks: { type: [checkItemSchema], default: [] },
		sortOrder: { type: Number, default: 0 },
	},
	{ timestamps: true, versionKey: false },
);

savedRequestSchema.index({ collectionId: 1, folderId: 1, sortOrder: 1, name: 1 });

export const SavedRequest = mongoose.model("SavedRequest", savedRequestSchema);
