import { Router } from "express";
import { unitsController } from "./units.controller";

export const unitsRouter = Router();

unitsRouter.get("/", unitsController.list);
