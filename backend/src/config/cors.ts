import type { CorsOptions } from "cors";

const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as Postman.
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },

  // Allow cookies to be sent with requests.
  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

allowedHeaders: [
  "Content-Type",
  "Authorization",
  "x-test-user-id",
],
};

export default corsOptions;