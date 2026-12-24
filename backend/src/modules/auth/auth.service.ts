import { ApiError } from "../../utils/api-error";
import { verifyGoogleIdToken } from "../../utils/google-auth";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signAccessToken } from "../../utils/tokens";
import { authRepository } from "./auth.repository";
import type {
  AuthSessionResult,
  AuthUserRow,
  OrganizationProfile,
  PublicUser,
} from "./auth.types";
import type {
  CompleteProfileInput,
  CreateAccountInput,
  LoginInput,
} from "./auth.validation";

function isPostgresUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

function toPublicUser(
  user: AuthUserRow,
  profile?: OrganizationProfile
): PublicUser {
  return {
    id: user.user_id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    accountStatus: user.account_status,
    profileCompleted: user.profile_completed,
    authProvider: user.google_sub ? "google" : "email",
    createdAt: user.created_at,
    ...(profile ? { profile } : {}),
  };
}

function buildSession(
  user: AuthUserRow,
  profile?: OrganizationProfile
): AuthSessionResult {
  const accessToken = signAccessToken({
    id: user.user_id,
    email: user.email,
    role: user.role,
    accountStatus: user.account_status,
    profileCompleted: user.profile_completed,
  });

  return {
    accessToken,
    user: toPublicUser(user, profile),
    requiresProfileCompletion: !user.profile_completed,
  };
}

function assertAccountCanSignIn(user: AuthUserRow): void {
  if (user.account_status === "deactivated") {
    throw new ApiError(
      403,
      "Your account has been deactivated. Please contact the FoodBridge administrator."
    );
  }

  if (user.account_status !== "active") {
    throw new ApiError(
      403,
      "Your account is not active. Please contact the FoodBridge administrator."
    );
  }
}

export const authService = {
  async createAccount(input: CreateAccountInput): Promise<AuthSessionResult> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new ApiError(
        409,
        "An account with this email already exists. Please log in."
      );
    }

    const passwordHash = await hashPassword(input.password);

    try {
      const user = await authRepository.createEmailAccount({
        fullName: input.fullName,
        email: input.email,
        passwordHash,
      });
      return buildSession(user);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ApiError(
          409,
          "An account with this email already exists. Please log in."
        );
      }
      throw error;
    }
  },

  async google(idToken: string): Promise<AuthSessionResult> {
    const identity = await verifyGoogleIdToken(idToken);

    let user = await authRepository.findByGoogleSub(identity.sub);

    if (!user) {
      const existingByEmail = await authRepository.findByEmail(identity.email);
      if (existingByEmail) {
        throw new ApiError(
          409,
          "An account already exists for this email. Sign in using its original method; automatic account linking is disabled."
        );
      }

      try {
        user = await authRepository.createGoogleAccount({
          fullName: identity.fullName,
          email: identity.email,
          sub: identity.sub,
        });
      } catch (error) {
        if (isPostgresUniqueViolation(error)) {
          user = await authRepository.findByGoogleSub(identity.sub);
          if (!user) {
            throw new ApiError(
              409,
              "An account already exists for this email. Sign in using its original method."
            );
          }
        } else {
          throw error;
        }
      }
    }

    assertAccountCanSignIn(user);
    await authRepository.updateLastLogin(user.user_id);

    const profile = user.profile_completed
      ? await authRepository.findProfileByUser(user)
      : undefined;

    return buildSession(user, profile);
  },

  async login(input: LoginInput): Promise<AuthSessionResult> {
    const user = await authRepository.findByEmail(input.email);

    // Check password first before disclosing account status to prevent enumeration.
    if (
      !user ||
      !user.password_hash ||
      !(await verifyPassword(input.password, user.password_hash))
    ) {
      throw new ApiError(401, "Invalid email or password.");
    }

    assertAccountCanSignIn(user);
    await authRepository.updateLastLogin(user.user_id);

    const profile = user.profile_completed
      ? await authRepository.findProfileByUser(user)
      : undefined;

    return buildSession(user, profile);
  },

  async completeProfile(
    userId: number,
    input: CompleteProfileInput
  ): Promise<AuthSessionResult> {
    try {
      const { user, profile } = await authRepository.completeProfile(
        userId,
        input
      );

      // Issue a fresh JWT with the updated role and active status.
      return buildSession(user, profile);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ApiError(
          409,
          "A profile has already been submitted for this account."
        );
      }
      throw error;
    }
  },

  async getCurrentUser(userId: number): Promise<PublicUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "Account not found.");
    }

    assertAccountCanSignIn(user);

    const profile = user.profile_completed
      ? await authRepository.findProfileByUser(user)
      : undefined;

    return toPublicUser(user, profile);
  },
};
