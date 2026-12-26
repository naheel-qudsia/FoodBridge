import { z } from "zod";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const pickupFields = {
  pickupDate: z
    .string({ message: "Pickup date is required." })
    .trim()
    .regex(DATE_REGEX, "Pickup date must use YYYY-MM-DD format."),
  pickupStartTime: z
    .string({ message: "Pickup start time is required." })
    .trim()
    .regex(TIME_REGEX, "Pickup start time must use HH:MM (24-hour) format."),
  pickupEndTime: z
    .string({ message: "Pickup end time is required." })
    .trim()
    .regex(TIME_REGEX, "Pickup end time must use HH:MM (24-hour) format."),
  pickupAddress: z
    .string({ message: "Pickup location is required." })
    .trim()
    .min(3, "Pickup location must be at least 3 characters.")
    .max(200, "Pickup location must be at most 200 characters."),
  notes: z
    .string()
    .trim()
    .max(500, "Pickup instructions must be at most 500 characters.")
    .optional(),
  timezoneOffsetMinutes: z
    .number()
    .int()
    .min(-840)
    .max(840)
    .optional(),
};

export const createPickupScheduleSchema = z
  .object({
    requestId: z
      .number({ message: "Donation request ID is required." })
      .int("Donation request ID must be a whole number.")
      .positive("Donation request ID must be positive."),
    ...pickupFields,
  })
  .strict()
  .refine((data) => data.pickupEndTime > data.pickupStartTime, {
    message: "Pickup end time must be after pickup start time.",
    path: ["pickupEndTime"],
  });

export const updatePickupScheduleSchema = z
  .object(pickupFields)
  .strict()
  .refine((data) => data.pickupEndTime > data.pickupStartTime, {
    message: "Pickup end time must be after pickup start time.",
    path: ["pickupEndTime"],
  });

