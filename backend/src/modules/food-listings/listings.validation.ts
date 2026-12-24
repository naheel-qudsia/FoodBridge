import { z } from "zod";

export const listingBodySchema = z.object({
  foodName: z.string().min(2).max(140),
  category: z.string().min(2).max(80),
  description: z.string().min(2).max(1000),
  totalQuantity: z.number().int().positive(),
  unit: z.string().min(1).max(40),
  condition: z.string().min(2).max(120),
  collectionDeadline: z.string().min(8),
  pickupAddress: z.string().min(3).max(200),
  pickupInstructions: z.string().max(400).default(""),
  storageInfo: z.string().max(200).default(""),
  allergenInfo: z.string().max(200).default(""),
  expiryDate: z.string().min(4),
});