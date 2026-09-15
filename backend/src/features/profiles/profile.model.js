import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: 120 },
		email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
		avatarColor: { type: String, required: true, match: /^#[0-9A-Fa-f]{6}$/ },
		isProfile: { type: Boolean, default: true, index: true },
		activeEnvironmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Environment", default: null },
		sortOrder: { type: Number, default: 0 },
	},
	{ timestamps: true, versionKey: false },
);

profileSchema.index({ email: 1 }, { unique: true });
profileSchema.index({ name: 1 });

export const Profile = mongoose.model("Profile", profileSchema);
