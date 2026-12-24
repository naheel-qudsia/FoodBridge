import type { FoodCategoryName } from "../food-categories/categories.types";

export type ListingStatus =
  | "available"
  | "fully_reserved"
  | "completed"
  | "closed"
  | "expired";

export interface FoodListing {
  id: number;
  businessId: number;
  businessName: string;
  foodName: string;
  category: FoodCategoryName;
  description: string;
  totalQuantity: number;
  availableQuantity?: number;
  reservedQuantity: number;
  collectedQuantity: number;
  unit: string;
  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;
  storageInfo: string;
  allergenInfo: string;
  expiryDate: string;
  status: ListingStatus;
  createdAt: string;
}


export interface ListingFormPayload {
  foodName: string;
  categoryId: number;
  description: string;
  totalQuantity: number;
  unitId: number;
  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;
  storageInfo: string;
  allergenInfo: string;
  expiryDate: string;
}
