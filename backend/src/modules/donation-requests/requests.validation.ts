import { z } from "zod";

// Validate a new donation request.
export const createDonationRequestSchema = z
  .object({
    listingId: z
      .number()
      .int("Listing ID must be a whole number.")
      .positive("Listing ID must be positive."),

    requestedQuantity: z
      .number()
      .finite("Requested quantity must be a valid number.")
      .positive("Requested quantity must be greater than zero.")
      .refine(
        (value) =>
          Math.abs(value * 100 - Math.round(value * 100)) < 1e-8,
        "Requested quantity can have at most 2 decimal places."
      ),

    requestMessage: z
      .string()
      .trim()
      .max(1000, "Request message cannot exceed 1000 characters.")
      .optional()
      .transform((message) => message || undefined),
  })
  .strict();

// Validate a Business rejection decision.
export const rejectDonationRequestSchema = z
  .object({
    decisionNote: z
      .string()
      .trim()
      .max(1000, "Rejection reason cannot exceed 1000 characters.")
      .optional()
      .transform((note) => note || undefined),
  })
  .strict();