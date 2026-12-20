
import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

import { ApiError } from "../utils/api-error";

export function validate<T>(schema: ZodType<T>) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ) => {

    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return next(
        new ApiError(
          400,
          "Validation failed.",
          parsed.error.flatten().fieldErrors
        )
      );
    }

    req.body = parsed.data;

    return next();
  };
}
