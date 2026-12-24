import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { listingsController } from "./listings.controller";
import { listingBodySchema } from "./listings.validation";

export const listingsRouter = Router();

listingsRouter.use(authenticate);
listingsRouter.get("/", listingsController.list);
listingsRouter.get("/mine", authorize("business"), listingsController.listMine);
listingsRouter.post("/", authorize("business"), validate(listingBodySchema), listingsController.create);
listingsRouter.patch("/:id", authorize("business"), validate(listingBodySchema), listingsController.update);
listingsRouter.patch("/:id/close", authorize("business"), listingsController.close);
