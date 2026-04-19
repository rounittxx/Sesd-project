import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";

// global error handler — every thrown ApiError lands here
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: err.message,
      details: err.details,
    });
  }

  // mongoose duplicate key (e.g. unique email)
  if (typeof err === "object" && err && (err as any).code === 11000) {
    return res.status(409).json({ error: "duplicate value", details: (err as any).keyValue });
  }

  logger.error("unhandled error", err);
  res.status(500).json({ error: "Internal server error" });
}

// 404 fallthrough
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "route not found" });
}
