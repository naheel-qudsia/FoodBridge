
import { z } from "zod";

export const updateReceivingOrganizationSchema = z.object({

  // Organization information
  name: z.string().trim().min(2).max(140),

  type: z.enum([
    "NGO",
    "orphanage",
    "elderly_care_home",
  ]),

  // Contact information
  phone: z.string().trim().min(4).max(40).nullable(),

  contactEmail: z.string().trim().email().nullable(),

  // Location information
  address: z.string().trim().min(3).max(200),

  city: z.string().trim().min(2).max(100).nullable(),

  country: z.string().trim().min(2).max(100).nullable(),

  // Additional information
  websiteUrl: z.string().trim().url().nullable(),

  description: z.string().trim().max(1000).nullable(),

});
