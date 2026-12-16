import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body) as T;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(422).json({
          message: 'Validation failed.',
          errors: error.flatten().fieldErrors,
        });
        return;
      }
      next(error);
    }
  };
}
