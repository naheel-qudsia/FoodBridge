
export type DonationRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

// Data sent when an organization requests a donation.
export interface CreateDonationRequestPayload {
  listingId: number;
  requestedQuantity: number;
  requestMessage?: string;
}

// Basic response after creating or cancelling a request.
export interface CreatedDonationRequest {
  id: number;
  listingId: number;
  requestedQuantity: number;
  requestMessage: string | null;
  status: DonationRequestStatus;
  submittedAt: string;
  reviewedByUserId: number | null;
  decisionNote: string | null;
  reviewedAt: string | null;
  updatedAt: string;
}

// Request details displayed on the My Requests page.
export interface DonationRequest extends CreatedDonationRequest {
  foodName: string;
  description: string;
  category: string;
  businessName: string;

  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  collectedQuantity: number;

  unit: string;
  condition: string;

  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;
  storageInfo: string;
  allergenInfo: string;
  expiryDate: string | null;

  listingStatus: string;
}
