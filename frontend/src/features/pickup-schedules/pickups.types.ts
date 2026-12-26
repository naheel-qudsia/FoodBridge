import type { RequestStatus } from "../messages/messages.types";

export type ScheduleStatus = "scheduled" | "completed" | "cancelled" | "missed";

export interface PickupSchedule {
  id: number;
  requestId: number;
  listingId: number;
  foodName: string;
  requestedQuantity: number;
  unit: string;
  requestStatus: RequestStatus;
  collectionDeadline: string;
  businessName: string;
  organizationName: string;
  pickupDate: string;
  pickupStartTime: string;
  pickupEndTime: string;
  pickupAddress: string;
  scheduleStatus: ScheduleStatus;
  notes: string;
  createdByUserId: number;
  createdAt: string;
  updatedAt: string;
  confirmations: {
    businessHandover: PickupConfirmationSummary | null;
    recipientReceipt: PickupConfirmationSummary | null;
  };
  collectionException: PickupExceptionSummary | null;
}

export interface PickupConfirmationSummary {
  confirmedByUserId: number;
  confirmedAt: string;
}

export interface PickupExceptionSummary {
  reportedByUserId: number | null;
  reportedByName: string;
  reportedAt: string;
  releasedQuantity: number;
  notes: string;
}

export interface UnscheduledCollectionException {
  requestId: number;
  listingId: number;
  foodName: string;
  requestedQuantity: number;
  unit: string;
  collectionDeadline: string;
  businessName: string;
  organizationName: string;
  collectionException: PickupExceptionSummary;
}

export interface ApprovedRequestWithoutSchedule {
  requestId: number;
  listingId: number;
  foodName: string;
  requestedQuantity: number;
  unit: string;
  collectionDeadline: string;
  defaultPickupAddress: string;
  organizationName: string;
}

export interface PickupScheduleFormPayload {
  pickupDate: string;
  pickupStartTime: string;
  pickupEndTime: string;
  pickupAddress: string;
  notes?: string;
  timezoneOffsetMinutes?: number;
}

export interface CreatePickupSchedulePayload extends PickupScheduleFormPayload {
  requestId: number;
}

