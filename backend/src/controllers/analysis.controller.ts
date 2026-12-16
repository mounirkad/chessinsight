import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { analyzeGame } from '../services/analysis/AnalysisOrchestrator.js';
import { env } from '../config/env.js';

export async function startAnalysisController(req: Request, res: Response): Promise<void> {
  const gameId = Number(req.params.id);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    res.status(400).json({ message: 'Invalid game id' });
    return;
  }

  const game = await prisma.chessGame.findUnique({ where: { id: gameId } });
  if (!game) {
    res.status(404).json({ message: 'Game not found' });
    return;
  }

  if (game.analysisStatus === 'analyzing') {
    res.status(409).json({ message: 'Analysis already in progress' });
    return;
  }

  // Lancer en arrière-plan (non bloquant)
  setImmediate(() => {
    void analyzeGame(gameId, env.STOCKFISH_DEPTH).catch((err) => {
      console.error('Analysis failed:', err);
    });
  });

  res.status(202).json({ message: 'Analysis started', gameId });
}

export async function getAnalysisController(req: Request, res: Response): Promise<void> {
  const gameId = Number(req.params.id);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    res.status(400).json({ message: 'Invalid game id' });
    return;
  }

  const game = await prisma.chessGame.findUnique({
    where: { id: gameId },
    include: {
      moves: {
        orderBy: { ply: 'asc' },
        include: { analysis: true },
      },
    },
  });

  if (!game) {
    res.status(404).json({ message: 'Game not found' });
    return;
  }

  res.json({
    data: {
      id: game.id,
      analysis_status: game.analysisStatus,
      analysis_progress: game.analysisProgress,
      analysis_depth: game.analysisDepth,
      analysis_error: game.analysisError,
      analyzed_at: game.analyzedAt?.toISOString() ?? null,
      moves: game.moves.map((m) => ({
        ply: m.ply,
        san: m.san,
        uci: m.uci,
        classification: m.analysis?.classification ?? null,
        eval_before_cp: m.analysis?.evalBeforeCp ?? null,
        eval_after_cp: m.analysis?.evalAfterCp ?? null,
        cp_loss: m.analysis?.cpLoss ?? null,
        best_move_uci: m.analysis?.bestMoveUci ?? null,
      })),
    },
  });
}
