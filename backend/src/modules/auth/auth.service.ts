import { ApiError } from "../../utils/api-error";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signAccessToken } from "../../utils/tokens";
import { authRepository } from "./auth.repository";
import type {
  CreatedUserRow,
  LoginInput,
  RegisterBusinessInput,
  RegisterInput,
  RegisterReceivingOrganizationInput,
} from "./auth.types";

function isPostgresUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

/** Friendly early answer for the common case of a repeated email. */
async function assertEmailIsFree(email: string): Promise<void> {
  const existingUser = await authRepository.findByEmail(email);
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }
}

/**
 * Runs the account creation and turns a unique-index violation into a 409.
 * The unique index is the final protection against two simultaneous
 * registrations that use the same email address.
 */
async function createAccountSafely<T>(create: () => Promise<T>): Promise<T> {
  try {
    return await create();
  } catch (error) {
    if (isPostgresUniqueViolation(error)) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw error;
  }
}

/** Response sent to the frontend. Never contains the password or its hash. */
function toRegistrationResult(
  createdUser: CreatedUserRow,
  profile: RegisterInput["profile"]
) {
  return {
    user: {
      id: createdUser.user_id,
      fullName: createdUser.full_name,
      email: createdUser.email,
      role: createdUser.role,
      accountStatus: createdUser.account_status,
      createdAt: createdUser.created_at,
      profile,
    },
  };
}

async function registerBusiness(input: RegisterBusinessInput) {
  const email = input.email.trim().toLowerCase();
  await assertEmailIsFree(email);

  const passwordHash = await hashPassword(input.password);
  const createdUser = await createAccountSafely(() =>
    authRepository.createBusinessAccount({ ...input, email }, passwordHash)
  );

  return toRegistrationResult(createdUser, input.profile);
}

async function registerReceivingOrganization(
  input: RegisterReceivingOrganizationInput
) {
  const email = input.email.trim().toLowerCase();
  await assertEmailIsFree(email);

  const passwordHash = await hashPassword(input.password);
  const createdUser = await createAccountSafely(() =>
    authRepository.createReceivingOrganizationAccount({ ...input, email }, passwordHash)
  );

  return toRegistrationResult(createdUser, input.profile);
}

export const authService = {
  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password.1");
    }

    const passwordIsValid = await verifyPassword(input.password, user.password_hash);
    if (!passwordIsValid) {
      throw new ApiError(401, "Invalid email or password.");
    }

    // Only a user who proved they know the password is told the account status,
    // so outsiders cannot use this endpoint to discover which emails exist.
    if (user.account_status === "pending") {
      throw new ApiError(
        403,
        "Your account is waiting for admin approval. You will be able to sign in once it is activated."
      );
    }

    if (user.account_status === "deactivated") {
      throw new ApiError(
        403,
        "Your account has been deactivated. Please contact the FoodBridge administrator."
      );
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

  registerBusiness,
  registerReceivingOrganization,

  /** Picks the right registration flow from the validated `role`. */
  async register(input: RegisterInput) {
    if (input.role === "business") {
      return registerBusiness(input as RegisterBusinessInput);
    }
    return registerReceivingOrganization(input as RegisterReceivingOrganizationInput);
  },
};
