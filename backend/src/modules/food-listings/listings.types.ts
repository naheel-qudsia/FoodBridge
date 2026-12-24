export type ListingStatus =
  | "available"
  | "fully_reserved"
  | "completed"
  | "closed"
  | "expired";

export interface ListingInput {
  foodName: string;
  category: string;
  description: string;
  totalQuantity: number;
  unit: string;
  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;
  storageInfo: string;
  allergenInfo: string;
  expiryDate: string;
}

export interface ListingRow {
  id: number;
  business_id: number;
  business_name: string;
  food_name: string;
  category: string;
  description: string;
  total_quantity: number;
  reserved_quantity: number;
  collected_quantity: number;
  unit: string;
  condition: string;
  collection_deadline: string;
  pickup_address: string;
  pickup_instructions: string;
  storage_info: string;
  allergen_info: string;
  expiry_date: string;
  status: ListingStatus;
  created_at: string;
}