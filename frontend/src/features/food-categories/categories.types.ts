export type FoodCategoryName =
  | "Bakery"
  | "Fruits & Vegetables"
  | "Dairy"
  | "Meat & Poultry"
  | "Prepared Meals"
  | "Canned & Packaged"
  | "Grains & Pasta"
  | "Beverages"
  | "Other";

export interface FoodCategory {
  id: number;
  name: FoodCategoryName;
  description: string;
}
