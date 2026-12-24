import { z } from "zod";

export const listingBodySchema = z
  .object({
    foodName: z
      .string()
      .trim()
      .min(2, "Food name must be at least 2 characters.")
      .max(140),
    categoryId: z
      .number()
      .int("Category ID must be a whole number.")
      .positive("Category ID must be positive."),
    description: z.string().trim().max(1000).default(""),
    totalQuantity: z
      .number()
      .int("Total quantity must be a whole number.")
      .positive("Total quantity must be at least 1."),
    unitId: z
      .number()
      .int("Unit ID must be a whole number.")
      .positive("Unit ID must be positive."),
    condition: z
      .string()
      .trim()
      .min(2, "Food condition must be at least 2 characters.")
      .max(120),
    collectionDeadline: z
      .string()
      .trim()
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: "Collection deadline must be a valid date and time.",
      }),
    pickupAddress: z
      .string()
      .trim()
      .min(3, "Pickup address must be at least 3 characters.")
      .max(200),
    pickupInstructions: z.string().trim().max(400).default(""),
    storageInfo: z.string().trim().max(200).default(""),
    allergenInfo: z.string().trim().max(200).default(""),
    expiryDate: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
        { message: "Expiry date must use YYYY-MM-DD format." }
      )
      .default(""),
  })
  .strict();
