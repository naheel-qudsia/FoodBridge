import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  // No minimum beyond "not empty": login must not reveal the password policy.
  password: z.string().min(1).max(128),
});

/**
 * KAN-114: Business-only public registration.
 * KAN-115 will add the Receiving Organization registration contract.
 * A caller cannot select admin or another role through this endpoint.
 *
 * Password: 8 to 72 characters (bcrypt ignores everything after 72 bytes).
 */
export const registerBusinessSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
    role: z.literal("business"),
    profile: z
      .object({
        name: z.string().trim().min(2).max(140),
        type: z.enum(["restaurant", "bakery", "supermarket", "other"]),
        phone: z.string().trim().min(4).max(40),
        address: z.string().trim().min(3).max(200),
        city: z.string().trim().min(2).max(100),
        country: z.string().trim().min(2).max(100),
      })
      .strict(),
  })
  .strict();

export type RegisterBusinessRequest = z.infer<typeof registerBusinessSchema>;
