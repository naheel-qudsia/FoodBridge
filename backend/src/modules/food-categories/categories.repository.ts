import { query } from "../../config/database";

export interface CategoryRow {
  category_id: number;
  category_name: string;
  description: string | null;
}

export const categoriesRepository = {
  async listAll(): Promise<CategoryRow[]> {
    const res = await query<CategoryRow>(
      `SELECT category_id, category_name, description
       FROM food_categories
       ORDER BY category_id ASC`
    );
    return res.rows;
  },
};
