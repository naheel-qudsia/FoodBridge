import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env";
import { ApiError } from "./api-error";

export interface VerifiedGoogleIdentity {
  sub: string;
  email: string;
  fullName: string;
}

const oauthClient = new OAuth2Client();

export async function verifyGoogleIdToken(
  idToken: string
): Promise<VerifiedGoogleIdentity> {
  if (!env.googleClientId) {
    throw new ApiError(
      503,
      "Google sign-in is not configured on this server. Set GOOGLE_CLIENT_ID in backend/.env."
    );
  }

  try {
    const ticket = await oauthClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new ApiError(
        401,
        "Google identity or verified email could not be confirmed."
      );
    }

    const email = payload.email.trim().toLowerCase();
    const rawName = (payload.name ?? "").trim();
    const fullName = rawName.length >= 2 ? rawName : email.split("@")[0] ?? "User";

    return {
      sub: payload.sub,
      email,
      fullName,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(401, "Google ID token is invalid or expired.");
  }
}
