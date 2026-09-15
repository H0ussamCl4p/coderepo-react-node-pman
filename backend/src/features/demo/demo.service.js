import { demoRepository } from "./demo.repository.js";
import { AppError } from "../../shared/errors/app-error.js";

export const demoService = {
	async listItems() {
		const items = await demoRepository.list();
		return {
			items,
			total: items.length,
		};
	},

	async getItemById(id) {
		const item = await demoRepository.findById(id);
		if (!item) {
			throw new AppError(404, "ITEM_NOT_FOUND", `Item with id ${id} was not found.`);
		}
		return item;
	},

	async createItem(data) {
		const { name, description = "", tags = [] } = data || {};
		if (!name || !name.trim()) {
			throw new AppError(400, "VALIDATION_FAILED", "Name is required.");
		}
		return demoRepository.create({
			name: name.trim(),
			description: description ? String(description).trim() : "",
			tags: Array.isArray(tags) ? tags : [],
		});
	},

	async updateItem(id, data) {
		const existing = await demoRepository.findById(id);
		if (!existing) {
			throw new AppError(404, "ITEM_NOT_FOUND", `Item with id ${id} was not found.`);
		}
		const update = {};
		if (data.name !== undefined) {
			if (!data.name || !String(data.name).trim()) {
				throw new AppError(400, "VALIDATION_FAILED", "Name cannot be empty.");
			}
			update.name = String(data.name).trim();
		}
		if (data.description !== undefined) {
			update.description = String(data.description).trim();
		}
		if (data.tags !== undefined && Array.isArray(data.tags)) {
			update.tags = data.tags;
		}
		return demoRepository.update(id, update);
	},

	async deleteItem(id) {
		const item = await demoRepository.findById(id);
		if (!item) {
			throw new AppError(404, "ITEM_NOT_FOUND", `Item with id ${id} was not found.`);
		}
		return demoRepository.delete(id);
	},
};
