export type PickupStatus = "scheduled" | "rescheduled" | "completed" | "not_collected";

export interface PickupSchedule {
  id: number;
  requestId: number;
  foodName: string;
  requestedQuantity: number;
  unit: string;
  businessName: string;
  organizationName: string;
  pickupAddress: string;
  pickupInstructions: string;
  scheduledDate: string;
  timeWindowStart: string;
  timeWindowEnd: string;
  collectionDeadline: string;
  status: PickupStatus;
  notes?: string;
}

export interface PickupSchedulePayload {
  requestId: number;
  scheduledDate: string;
  timeWindowStart: string;
  timeWindowEnd: string;
  notes?: string;
}
