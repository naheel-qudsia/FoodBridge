import express from "express";
import cors from "cors";
import corsOptions from "./config/cors";
import { businessesRouter } from "./modules/businesses/businesses.routes";
import { notFoundHandler } from "./middleware/not-found";
import { errorHandler } from "./middleware/error-handler";
import { receivingOrganizationsRouter} from "./modules/receiving-organizations/receiving-organizations.routes";
import { usersRouter } from "./modules/users/users.routes";

const app = express();

// Configure CORS before registering routes.
app.use(cors(corsOptions));

// Parse incoming JSON requests.
app.use(express.json());

// Health check endpoint.
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "FoodBridge API is running",
  });
});

// Register Business routes.
app.use("/api/users", usersRouter);
app.use("/api/businesses", businessesRouter);
app.use("/api/receiving-organizations", receivingOrganizationsRouter);



// Handle unknown routes.
app.use(notFoundHandler);

// Handle errors.
app.use(errorHandler);


export default app;