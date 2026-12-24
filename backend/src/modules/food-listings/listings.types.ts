export type ListingStatus =
  | "available"
  | "fully_reserved"
  | "completed"
  | "closed"
  | "expired";

export interface ListingInput {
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

export interface ListingRow {
  listing_id: number;
  business_id: number;
  owner_user_id: number;
  business_name: string;
  food_name: string;
  category_id: number;
  category_name: string;
  description: string | null;
  total_quantity: string | number;
  reserved_quantity: string | number;
  collected_quantity: string | number;
  unit_id: number;
  unit_symbol: string;
  food_condition: string | null;
  collection_deadline: string | Date;
  pickup_address: string;
  pickup_instructions: string | null;
  storage_information: string | null;
  allergen_information: string | null;
  expiry_date: string | Date | null;
  listing_status: ListingStatus;
  created_at: string | Date;
}
