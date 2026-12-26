import type { FoodCategoryName } from "../food-categories/categories.types";

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

export interface DonationRequest {
  id: number;
  listingId: number;
  foodName: string;
  category: FoodCategoryName;
  unit: string;
  businessId: number;
  businessName: string;
  pickupAddress: string;
  pickupInstructions: string;
  collectionDeadline: string;
  organizationId: number;
  organizationName: string;
  organizationType: string;
  requestedQuantity: number;
  status: RequestStatus;
  decisionReason?: string;
  businessConfirmed: boolean;
  organizationConfirmed: boolean;
  collectedAt?: string;
  createdAt: string;
}

export interface CreateDonationRequestPayload {
  listingId: number;
  requestedQuantity: number;
}
