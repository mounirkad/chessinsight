import type { Request, Response, NextFunction } from 'express';
import { InvalidPgnError } from '../exceptions/InvalidPgnError.js';
import { logger } from '../lib/logger.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof InvalidPgnError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  logger.error({ err }, 'Unhandled error');
  res.status(500).json({ message: 'Internal server error.' });
}
