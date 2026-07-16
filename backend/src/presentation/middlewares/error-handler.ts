import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors.js';

/**
 * Global Express error handler (4 parameters = Express error middleware).
 * - AppErrors → JSON with the error's status code and message
 * - Unknown errors → 500 with generic message, logged to console
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
