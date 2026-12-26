export type FoodCategoryName =
  | "Bakery"
  | "Prepared meals"
  | "Produce"
  | "Dairy"
  | "Packaged goods";

export interface FoodCategory {
  id: number;
  name: FoodCategoryName;
  description: string;
}
