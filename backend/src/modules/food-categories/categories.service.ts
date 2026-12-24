import { categoriesRepository } from "./categories.repository";

export const categoriesService = {
  async listCategories() {
    const rows = await categoriesRepository.listAll();
    return rows.map((row) => ({
      id: row.category_id,
      name: row.category_name,
      description: row.description ?? "",
    }));
  },
};
