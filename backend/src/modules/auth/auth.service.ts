import { ApiError } from "../../utils/api-error";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signAccessToken } from "../../utils/tokens";
import { authRepository } from "./auth.repository";
import type { LoginInput, RegisterBusinessInput } from "./auth.types";

function isPostgresUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export const authService = {
  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const passwordIsValid = await verifyPassword(input.password, user.password_hash);
    if (!passwordIsValid) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const accessToken = signAccessToken({
      id: user.user_id,
      email: user.email,
      role: user.role,
      accountStatus: user.account_status,
    });

    return {
      accessToken,
      user: {
        id: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        accountStatus: user.account_status,
        createdAt: user.created_at,
      },
    };
  },

  async registerBusiness(input: RegisterBusinessInput) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const existingUser = await authRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const passwordHash = await hashPassword(input.password);

    try {
      const createdUser = await authRepository.createBusinessAccount(
        { ...input, email: normalizedEmail, role: "business" },
        passwordHash
      );

      return {
        user: {
          id: createdUser.user_id,
          fullName: createdUser.full_name,
          email: createdUser.email,
          role: createdUser.role,
          accountStatus: createdUser.account_status,
          createdAt: createdUser.created_at,
          profile: input.profile,
        },
      };
    } catch (error) {
      // The unique index is the final protection against simultaneous
      // registrations using the same email address.
      if (isPostgresUniqueViolation(error)) {
        throw new ApiError(409, "An account with this email already exists.");
      }
      throw error;
    }
  },
};
