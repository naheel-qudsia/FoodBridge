import { z } from "zod";

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(255)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(1, "Password is required.").max(128),
  })
  .strict();

export const createAccountSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(255)
      .transform((value) => value.toLowerCase()),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be at most 72 characters."),
  })
  .strict();

export const googleTokenSchema = z
  .object({
    idToken: z.string().min(20, "A valid Google ID token is required."),
  })
  .strict();

const profileBase = {
  fullName: z
    .string()
    .trim()
    .min(2, "Contact full name must be at least 2 characters.")
    .max(120),
  name: z
    .string()
    .trim()
    .min(2, "Business or organization name must be at least 2 characters.")
    .max(140),
  phone: z
    .string()
    .trim()
    .min(4, "Phone number must be at least 4 characters.")
    .max(40),
  address: z
    .string()
    .trim()
    .min(3, "Address must be at least 3 characters.")
    .max(200),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters.")
    .max(100),
  country: z
    .string()
    .trim()
    .min(2, "Country must be at least 2 characters.")
    .max(100),
};

// Strictly forbid 'admin' or 'user' roles during profile completion.
export const completeProfileSchema = z.discriminatedUnion("role", [
  z
    .object({
      ...profileBase,
      role: z.literal("business"),
      type: z.enum(["restaurant", "bakery", "supermarket", "other"]),
    })
    .strict(),
  z
    .object({
      ...profileBase,
      role: z.literal("receiving_organization"),
      type: z.enum(["NGO", "orphanage", "elderly_care_home"]),
    })
    .strict(),
]);

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type GoogleTokenInput = z.infer<typeof googleTokenSchema>;
export type CompleteProfileInput = z.infer<typeof completeProfileSchema>;
