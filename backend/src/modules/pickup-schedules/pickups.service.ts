import { ApiError } from "../../utils/api-error";
import { pickupsRepository } from "./pickups.repository";
import type {
  ApprovedRequestWithoutSchedule,
  CreatePickupScheduleInput,
  PickupScheduleInput,
  PickupScheduleItem,
  PickupScheduleRow,
  UnscheduledCollectionExceptionItem,
} from "./pickups.types";

function formatDateOnly(value: string | Date): string {
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}

function formatTimeOnly(value: string): string {
  return value.slice(0, 5);
}

function formatTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function parsePositiveId(raw: number, label: string): number {
  if (!Number.isInteger(raw) || raw <= 0) {
    throw new ApiError(400, `Invalid ${label}.`);
  }
  return raw;
}

function combineDateTime(
  dateStr: string,
  timeStr: string,
  timezoneOffsetMinutes?: number
): Date {
  if (typeof timezoneOffsetMinutes === "number") {
    const [year, month, day] = dateStr.split("-").map(Number);
    const [hour, minute] = timeStr.split(":").map(Number);
    if (
      [year, month, day, hour, minute].some((value) => !Number.isFinite(value))
    ) {
      throw new ApiError(400, "Invalid pickup date or time.");
    }
    const utcMs =
      Date.UTC(year!, month! - 1, day!, hour!, minute!, 0, 0) +
      timezoneOffsetMinutes * 60_000;
    return new Date(utcMs);
  }

  const parsed = new Date(`${dateStr}T${timeStr}:00`);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, "Invalid pickup date or time.");
  }
  return parsed;
}

function validatePickupWindow(
  input: PickupScheduleInput,
  collectionDeadline: string | Date
): void {
  const start = combineDateTime(
    input.pickupDate,
    input.pickupStartTime,
    input.timezoneOffsetMinutes
  );
  const end = combineDateTime(
    input.pickupDate,
    input.pickupEndTime,
    input.timezoneOffsetMinutes
  );

  if (end.getTime() <= start.getTime()) {
    throw new ApiError(400, "Pickup end time must be after pickup start time.");
  }

  if (start.getTime() <= Date.now()) {
    throw new ApiError(
      400,
      "Scheduled pickup date and time must not be in the past."
    );
  }

  const deadline = new Date(collectionDeadline);
  if (!Number.isNaN(deadline.getTime()) && end.getTime() > deadline.getTime()) {
    throw new ApiError(
      400,
      "Scheduled pickup window must not exceed the food listing's collection deadline."
    );
  }
}

function mapSchedule(row: PickupScheduleRow): PickupScheduleItem {
  const formatConfirmation = (
    confirmedByUserId: number | null,
    confirmedAt: string | Date | null
  ) =>
    confirmedByUserId === null || confirmedAt === null
      ? null
      : {
          confirmedByUserId,
          confirmedAt: formatTimestamp(confirmedAt),
        };

  return {
    id: row.schedule_id,
    requestId: row.request_id,
    listingId: row.listing_id,
    foodName: row.food_name,
    requestedQuantity: Number(row.requested_quantity),
    unit: row.unit_symbol,
    requestStatus: row.request_status,
    collectionDeadline: formatTimestamp(row.collection_deadline),
    businessName: row.business_name,
    organizationName: row.organization_name,
    pickupDate: formatDateOnly(row.pickup_date),
    pickupStartTime: formatTimeOnly(row.pickup_start_time),
    pickupEndTime: formatTimeOnly(row.pickup_end_time),
    pickupAddress: row.pickup_address,
    scheduleStatus: row.schedule_status,
    notes: row.notes ?? "",
    createdByUserId: row.created_by_user_id,
    createdAt: formatTimestamp(row.created_at),
    updatedAt: formatTimestamp(row.updated_at),
    confirmations: {
      businessHandover: formatConfirmation(
        row.handover_confirmed_by_user_id,
        row.handover_confirmed_at
      ),
      recipientReceipt: formatConfirmation(
        row.receipt_confirmed_by_user_id,
        row.receipt_confirmed_at
      ),
    },
    collectionException:
      row.request_status === "not_collected" &&
      row.exception_reported_at !== null
        ? {
            reportedByUserId: row.exception_reported_by_user_id,
            reportedByName: row.exception_reported_by_name ?? "Unknown user",
            reportedAt: formatTimestamp(row.exception_reported_at),
            releasedQuantity: Number(row.exception_quantity),
            notes: row.exception_notes ?? "",
          }
        : null,
  };
}

function mapDatabaseError(error: unknown): never {
  if (error && typeof error === "object" && "code" in error) {
    const pgError = error as { code?: string };
    if (pgError.code === "23505") {
      throw new ApiError(
        409,
        "A pickup schedule already exists for this donation request."
      );
    }
    if (pgError.code === "23514") {
      throw new ApiError(400, "Pickup end time must be after pickup start time.");
    }
  }
  throw error;
}

export const pickupsService = {
  async listMySchedules(userId: number): Promise<PickupScheduleItem[]> {
    const rows = await pickupsRepository.listForUser(userId);
    return rows.map(mapSchedule);
  },

  async listUnscheduledNotCollectedForUser(
    userId: number
  ): Promise<UnscheduledCollectionExceptionItem[]> {
    const rows =
      await pickupsRepository.listUnscheduledNotCollectedForUser(userId);
    return rows.map((row) => ({
      requestId: row.request_id,
      listingId: row.listing_id,
      foodName: row.food_name,
      requestedQuantity: Number(row.requested_quantity),
      unit: row.unit_symbol,
      collectionDeadline: formatTimestamp(row.collection_deadline),
      businessName: row.business_name,
      organizationName: row.organization_name,
      collectionException: {
        reportedByUserId: row.exception_reported_by_user_id,
        reportedByName:
          row.exception_reported_by_user_id === null
            ? "System"
            : row.exception_reported_by_name ?? "Unknown user",
        reportedAt: formatTimestamp(row.exception_reported_at),
        releasedQuantity: Number(row.exception_quantity),
        notes: row.exception_notes ?? "",
      },
    }));
  },

  async listSchedulableRequests(
    userId: number
  ): Promise<ApprovedRequestWithoutSchedule[]> {
    const rows =
      await pickupsRepository.listApprovedWithoutScheduleForBusiness(userId);

    return rows.map((row) => ({
      requestId: row.request_id,
      listingId: row.listing_id,
      foodName: row.food_name,
      requestedQuantity: Number(row.requested_quantity),
      unit: row.unit_symbol,
      collectionDeadline: formatTimestamp(row.collection_deadline),
      defaultPickupAddress: row.listing_pickup_address,
      organizationName: row.organization_name,
    }));
  },

  async getByRequestId(
    requestId: number,
    userId: number
  ): Promise<PickupScheduleItem> {
    const validRequestId = parsePositiveId(requestId, "donation request ID");
    const requestCtx = await pickupsRepository.findRequestContext(validRequestId);

    if (!requestCtx) {
      throw new ApiError(404, "Donation request not found.");
    }

    const isParticipant =
      requestCtx.business_user_id === userId ||
      requestCtx.organization_user_id === userId;

    if (!isParticipant) {
      throw new ApiError(
        403,
        "You do not have permission to view this pickup schedule."
      );
    }

    const schedule = await pickupsRepository.findByRequestId(validRequestId);
    if (!schedule) {
      throw new ApiError(404, "Pickup schedule not found for this request.");
    }

    return mapSchedule(schedule);
  },

  async createSchedule(
    userId: number,
    input: CreatePickupScheduleInput
  ): Promise<PickupScheduleItem> {
    const validRequestId = parsePositiveId(
      input.requestId,
      "donation request ID"
    );
    const requestCtx = await pickupsRepository.findRequestContext(validRequestId);

    if (!requestCtx) {
      throw new ApiError(404, "Donation request not found.");
    }

    if (requestCtx.business_user_id !== userId) {
      throw new ApiError(
        403,
        "Only the business that owns this food listing can create its pickup schedule."
      );
    }

    if (requestCtx.request_status !== "approved") {
      throw new ApiError(
        409,
        `A pickup schedule can only be created for an approved donation request (current status: "${requestCtx.request_status}").`
      );
    }

    validatePickupWindow(input, requestCtx.collection_deadline);

    const existing = await pickupsRepository.findByRequestId(validRequestId);
    if (existing) {
      throw new ApiError(
        409,
        "A pickup schedule already exists for this donation request. Use update instead."
      );
    }

    try {
      const created = await pickupsRepository.create(
        validRequestId,
        userId,
        input
      );
      if (!created) {
        throw new ApiError(
          409,
          "This request can no longer be scheduled because it is no longer approved or its collection deadline has passed."
        );
      }
      return mapSchedule(created);
    } catch (error) {
      mapDatabaseError(error);
    }
  },

  async updateSchedule(
    scheduleId: number,
    userId: number,
    input: PickupScheduleInput
  ): Promise<PickupScheduleItem> {
    const validScheduleId = parsePositiveId(scheduleId, "pickup schedule ID");
    const existing = await pickupsRepository.findByScheduleId(validScheduleId);

    if (!existing) {
      throw new ApiError(404, "Pickup schedule not found.");
    }

    if (existing.business_user_id !== userId) {
      throw new ApiError(
        403,
        "Only the business that owns this food listing can update its pickup schedule."
      );
    }

    if (existing.request_status !== "approved") {
      throw new ApiError(
        409,
        `Cannot update pickup schedule because the donation request status is "${existing.request_status}".`
      );
    }

    if (
      existing.handover_confirmed_by_user_id !== null ||
      existing.receipt_confirmed_by_user_id !== null
    ) {
      throw new ApiError(
        409,
        "A pickup schedule cannot be changed after either party confirms collection."
      );
    }

    validatePickupWindow(input, existing.collection_deadline);

    try {
      const updated = await pickupsRepository.update(validScheduleId, input);
      if (!updated) {
        throw new ApiError(404, "Pickup schedule not found.");
      }
      return mapSchedule(updated);
    } catch (error) {
      mapDatabaseError(error);
    }
  },
};
