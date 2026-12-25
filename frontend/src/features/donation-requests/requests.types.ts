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

// Payload for rejecting a donation request.
export interface RejectDonationRequestPayload {
  decisionNote?: string;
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

// Receiving Organization information returned by the backend.
export interface RequestOrganization {
  name: string;
  type: string;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string;
  city: string | null;
  country: string | null;
}

// Incoming request for the authenticated Business.
export interface IncomingDonationRequest extends CreatedDonationRequest {
  businessId: number;
  businessName: string;

  organization: RequestOrganization;

  foodName: string;
  description: string;
  category: string;
  unit: string;

  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  collectedQuantity: number;

  condition: string;
  collectionDeadline: string;
  pickupAddress: string;
  pickupInstructions: string;

  expiryDate: string | null;
  listingStatus: string;
}