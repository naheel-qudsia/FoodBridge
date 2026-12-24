import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/api-error";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  console.error("Unhandled backend error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
}