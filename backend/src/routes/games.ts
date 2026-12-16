import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { ImportGameSchema } from '../schemas/import.js';
import { importGameController } from '../controllers/gameImport.controller.js';

export const gamesRouter = Router();

gamesRouter.post(
  '/games/import',
  validateBody(ImportGameSchema),
  importGameController,
);
