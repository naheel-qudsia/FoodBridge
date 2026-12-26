import "dotenv/config";
import { app } from "./app";
import pool from "./config/database";
import { listingsRepository } from "./modules/food-listings/listings.repository";

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await pool.query("SELECT NOW()");
    await listingsRepository.expireListingsPastDeadline();

    console.log("Connected to PostgreSQL successfully!");

    const listingDeadlineSweep = setInterval(() => {
      void listingsRepository
        .expireListingsPastDeadline()
        .catch((error: unknown) => {
          console.error("Failed to expire listings past their deadline:", error);
        });
    }, 60_000);
    listingDeadlineSweep.unref();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`FoodBridge API is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to PostgreSQL:", error);
    process.exit(1);
  }
}

startServer();