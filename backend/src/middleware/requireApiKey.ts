import { timingSafeEqual } from "node:crypto";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { HttpError } from "../errors/HttpError.js";

export function requireApiKey(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const expectedKey = process.env.ANTFRESH_API_KEY;
  const providedKey = req.get("x-api-key");

  // Ensure that the server has an API key configured
  if (!expectedKey) {
    next(new HttpError(500, "API authentication is not configured"));
    return;
  }

  // Reject requests without an API key
  if (!providedKey) {
    next(new HttpError(401, "API key is required"));
    return;
  }

  const expected = Buffer.from(expectedKey);
  const provided = Buffer.from(providedKey);

  // Securely compare both keys
  if (
    expected.length !== provided.length ||
    !timingSafeEqual(expected, provided)
  ) {
    next(new HttpError(401, "Invalid API key"));
    return;
  }

  next();
}