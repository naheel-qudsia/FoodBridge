import type { QueryResultRow } from "pg";
import type { RequestStatus } from "../donation-requests/requests.types";

export type ScheduleStatus = "scheduled" | "completed" | "cancelled" | "missed";

export interface PickupScheduleInput {
  pickupDate: string; // YYYY-MM-DD
  pickupStartTime: string; // HH:MM
  pickupEndTime: string; // HH:MM
  pickupAddress: string;
  notes?: string;
  /** Browser Date.getTimezoneOffset() (UTC - local, in minutes). */
  timezoneOffsetMinutes?: number;
}

export interface CreatePickupScheduleInput extends PickupScheduleInput {
  requestId: number;
}

export interface PickupRequestContextRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  request_status: RequestStatus;
  food_name: string;
  requested_quantity: string | number;
  unit_symbol: string;
  collection_deadline: string | Date;
  listing_pickup_address: string;
  business_id: number;
  business_user_id: number;
  business_name: string;
  receiving_organization_id: number;
  organization_user_id: number;
  organization_name: string;
}

export interface PickupScheduleRow extends QueryResultRow {
  schedule_id: number;
  request_id: number;
  pickup_date: string | Date;
  pickup_start_time: string;
  pickup_end_time: string;
  pickup_address: string;
  schedule_status: ScheduleStatus;
  created_by_user_id: number;
  notes: string | null;
  created_at: string | Date;
  updated_at: string | Date;

  listing_id: number;
  food_name: string;
  requested_quantity: string | number;
  unit_symbol: string;
  request_status: RequestStatus;
  collection_deadline: string | Date;
  business_id: number;
  business_user_id: number;
  business_name: string;
  receiving_organization_id: number;
  organization_user_id: number;
  organization_name: string;
  handover_confirmed_by_user_id: number | null;
  handover_confirmed_at: string | Date | null;
  receipt_confirmed_by_user_id: number | null;
  receipt_confirmed_at: string | Date | null;
  exception_quantity: string | number | null;
  exception_reported_by_user_id: number | null;
  exception_reported_by_name: string | null;
  exception_notes: string | null;
  exception_reported_at: string | Date | null;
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

export interface PickupScheduleItem {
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

export interface UnscheduledCollectionExceptionRow extends QueryResultRow {
  request_id: number;
  listing_id: number;
  food_name: string;
  requested_quantity: string | number;
  unit_symbol: string;
  collection_deadline: string | Date;
  business_name: string;
  organization_name: string;
  exception_quantity: string | number;
  exception_reported_by_user_id: number | null;
  exception_reported_by_name: string | null;
  exception_notes: string | null;
  exception_reported_at: string | Date;
}

export interface UnscheduledCollectionExceptionItem {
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

