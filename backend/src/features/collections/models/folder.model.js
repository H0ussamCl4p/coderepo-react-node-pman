import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 120 },
		collectionId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Collection",
			required: true,
			index: true,
		},
		parentFolderId: {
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
		sortOrder: { type: Number, default: 0 },
	},
	{ timestamps: true, versionKey: false },
);

folderSchema.index({ collectionId: 1, parentFolderId: 1, sortOrder: 1, name: 1 });

export const Folder = mongoose.model("Folder", folderSchema);
