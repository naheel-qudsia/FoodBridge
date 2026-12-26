import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { pickupsController } from "./pickups.controller";
import {
  createPickupScheduleSchema,
  updatePickupScheduleSchema,
} from "./pickups.validation";

export const pickupsRouter = Router();

pickupsRouter.use(authenticate, authorize("business", "receiving_organization"));

// GET /api/pickups/mine — All schedules visible to the signed-in participant
pickupsRouter.get("/mine", pickupsController.listMine);

// GET /api/pickups/not-collected-without-schedule
pickupsRouter.get(
  "/not-collected-without-schedule",
  pickupsController.listUnscheduledNotCollected
);

// GET /api/pickups/schedulable — Business's approved requests awaiting a schedule
pickupsRouter.get(
  "/schedulable",
  authorize("business"),
  pickupsController.listSchedulable
);

// GET /api/pickups/requests/:requestId — Retrieve schedule for a specific request
pickupsRouter.get("/requests/:requestId", pickupsController.getByRequestId);

// POST /api/pickups — Business creates a schedule for an approved request
pickupsRouter.post(
  "/",
  authorize("business"),
  validate(createPickupScheduleSchema),
  pickupsController.create
);

// PATCH /api/pickups/:id — Business updates an existing schedule
pickupsRouter.patch(
  "/:id",
  authorize("business"),
  validate(updatePickupScheduleSchema),
  pickupsController.update
);
