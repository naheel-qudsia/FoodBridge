import "dotenv/config";
import { app } from "./app";
import pool from "./config/database";
import { listingsRepository } from "./modules/food-listings/listings.repository";
import { quantityTransactionsService } from "./modules/quantity-transactions/transactions.service";

const PORT = Number(process.env.PORT) || 3000;

async function expireCollectionDeadlines(): Promise<void> {
  await listingsRepository.expireListingsPastDeadline();
  await quantityTransactionsService.expireApprovedRequestsPastDeadlineWithoutSchedule();
}

async function startServer() {
  try {
    await pool.query("SELECT NOW()");
    await expireCollectionDeadlines();

    console.log("Connected to PostgreSQL successfully!");

    const collectionDeadlineSweep = setInterval(() => {
      void expireCollectionDeadlines().catch((error: unknown) => {
        console.error("Failed to process collection deadlines:", error);
      });
    }, 60_000);
    collectionDeadlineSweep.unref();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`FoodBridge API is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to PostgreSQL:", error);
    process.exit(1);
  }
}

startServer();