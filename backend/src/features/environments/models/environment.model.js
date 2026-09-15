import mongoose from "mongoose";

const variableItemSchema = new mongoose.Schema(
	{
		key: { type: String, required: true, trim: true },
		value: { type: String, default: "" },
		enabled: { type: Boolean, default: true },
		isSecret: { type: Boolean, default: false },
	},
	{ _id: false },
);

const environmentSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 120 },
		profileId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Profile",
			required: true,
			index: true,
		},
		variables: { type: [variableItemSchema], default: [] },
		isDefault: { type: Boolean, default: false },
	},
	{ timestamps: true, versionKey: false },
);

environmentSchema.index({ profileId: 1, name: 1 });

export const Environment = mongoose.model("Environment", environmentSchema);
