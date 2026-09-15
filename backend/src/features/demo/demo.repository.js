import { DemoItem } from "./models/demo-item.model.js";

export const demoRepository = {
	async list() {
		return DemoItem.find({}).sort({ createdAt: -1 }).lean();
	},

	async findById(id) {
		return DemoItem.findById(id).lean();
	},

	async create(data) {
		const item = new DemoItem(data);
		await item.save();
		return item.toObject();
	},

	async update(id, data) {
		return DemoItem.findByIdAndUpdate(id, data, { new: true }).lean();
	},

	async delete(id) {
		return DemoItem.findByIdAndDelete(id).lean();
	},

	async deleteMany() {
		await DemoItem.deleteMany({});
	},

	async syncIndexes() {
		await DemoItem.syncIndexes();
	},

	async count() {
		return DemoItem.countDocuments();
	},
};
