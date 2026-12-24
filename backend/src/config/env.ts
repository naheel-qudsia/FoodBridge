import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? "development";
const jwtSecret =
  process.env.JWT_SECRET ??
  (nodeEnv === "production" ? "" : "foodbridge-local-dev-secret-change-in-prod");

if (nodeEnv === "production" && !jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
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
