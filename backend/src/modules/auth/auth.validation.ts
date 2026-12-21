import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  // No minimum beyond "not empty": login must not reveal the password policy.
  password: z.string().min(1).max(128),
});

const accountFields = {
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
};

/** Profile fields shared by both roles. Each role adds its own `type` list. */
const profileFields = {
  name: z.string().trim().min(2).max(140),
  phone: z.string().trim().min(4).max(40),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100),
};
export const registerBusinessSchema = z
  .object({
    ...accountFields,
    role: z.literal("business"),
    profile: z
      .object({
        ...profileFields,
        type: z.enum(["restaurant", "bakery", "supermarket", "other"]),
      })
      .strict(),
  })
  .strict();

export const registerReceivingOrganizationSchema = z
  .object({
    ...accountFields,
    role: z.literal("receiving_organization"),
    profile: z
      .object({
        ...profileFields,
        type: z.enum(["NGO", "orphanage", "elderly_care_home"]),
      })
      .strict(),
  })
  .strict();
export const registerSchema = z.discriminatedUnion("role", [
  registerBusinessSchema,
  registerReceivingOrganizationSchema,
]);


export type RegisterBusinessRequest = z.infer<typeof registerBusinessSchema>;
export type RegisterReceivingOrganizationRequest = z.infer<typeof registerReceivingOrganizationSchema>;  