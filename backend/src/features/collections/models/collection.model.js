import mongoose from "mongoose";

const targetAuthSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			enum: ["none", "bearer", "basic", "apiKey"],
			default: "none",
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

const collectionSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 120 },
		description: { type: String, default: "", trim: true, maxlength: 500 },
		profileId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Profile",
			required: true,
			index: true,
		},
		sortOrder: { type: Number, default: 0 },
		auth: { type: targetAuthSchema, default: () => ({ type: "none" }) },
	},
	{ timestamps: true, versionKey: false },
);

collectionSchema.index({ profileId: 1, sortOrder: 1, name: 1 });

export const Collection = mongoose.model("Collection", collectionSchema);
