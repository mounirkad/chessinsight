import type { Request, Response } from 'express';
import { importGame } from '../services/pgn/importService.js';
import type { ImportGameBody } from '../schemas/import.js';
import { toGameResource } from './game.resource.js';

export async function importGameController(req: Request, res: Response): Promise<void> {
  const body = req.body as ImportGameBody;
  const userId = (req as Request & { user?: { id: number } }).user?.id ?? null;

  const game = await importGame({
    userId,
    pgn: body.pgn,
    source: body.source,
    sourceUrl: body.sourceUrl ?? null,
  });

  res.status(201).json({ data: toGameResource(game) });
}
