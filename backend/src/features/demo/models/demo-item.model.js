import mongoose from "mongoose";

const demoItemSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true },
		description: { type: String, default: "", trim: true },
		tags: { type: [String], default: [] },
	},
	{ timestamps: true, versionKey: false },
);

export const DemoItem = mongoose.model("DemoItem", demoItemSchema);
