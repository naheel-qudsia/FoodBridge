
export type DonationRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "collected"
  | "not_collected";

export interface CreateDonationRequestPayload {
  listingId: number;
  requestedQuantity: number;
  requestMessage?: string;
}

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


export interface IncomingDonationRequest extends CreatedDonationRequest {
  // Receiving organization information
  organizationName: string;
  organizationType: string;
  organizationContactPhone: string | null;
  organizationContactEmail: string | null;
  organizationAddress: string;
  organizationCity: string;
  organizationCountry: string;

  // Food listing information
  foodName: string;
  description: string | null;
  category: string;
  unit: string;

  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  collectedQuantity: number;

  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string | null;
  expiryDate: string | null;
  listingStatus: string;
}
