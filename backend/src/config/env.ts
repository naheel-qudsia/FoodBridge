import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? "development";
const jwtSecret =
  process.env.JWT_SECRET ??
  (nodeEnv === "production" ? "" : "foodbridge-local-dev-secret-change-in-prod");

if (nodeEnv === "production" && (jwtSecret.length < 32 || jwtSecret === "foodbridge-local-dev-secret-change-in-prod")) {
  throw new Error("JWT_SECRET must be at least 32 characters and non-default in production.");
}

if (nodeEnv === "production" && (!process.env.DB_PASSWORD || process.env.DB_PASSWORD === "foodbridge_dev" || !process.env.CORS_ORIGIN || process.env.CORS_ORIGIN.includes("*"))) {
  throw new Error("Production requires a non-default DB_PASSWORD and explicit CORS_ORIGIN.");
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv,
  dbHost: process.env.DB_HOST ?? "localhost",
  dbPort: Number(process.env.DB_PORT ?? 5432),
  dbName: process.env.DB_NAME ?? "foodbridge",
  dbUser: process.env.DB_USER ?? "foodbridge",
  dbPassword: process.env.DB_PASSWORD ?? "foodbridge_dev",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  googleClientId: (process.env.GOOGLE_CLIENT_ID ?? "").trim(),
};
