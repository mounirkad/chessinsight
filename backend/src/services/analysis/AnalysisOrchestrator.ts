import { prisma } from '../../lib/prisma.js';
import { logger } from '../../lib/logger.js';
import { analyzePositions, type AnalyzedMove } from '../stockfish/StockfishAnalysisService.js';
import { classifyMove } from '../classification/MoveClassificationService.js';

/**
 * Analyse une partie complète :
 * - charge les coups depuis la DB
 * - lance Stockfish sur chaque position
 * - classifie chaque coup
 * - écrit MoveAnalysis + met à jour chess_games.analysis_progress
 */
export async function analyzeGame(gameId: number, depth: number): Promise<void> {
  const game = await prisma.chessGame.findUnique({
    where: { id: gameId },
    include: { moves: { orderBy: { ply: 'asc' } } },
  });

  if (!game) {
    throw new Error(`Game ${gameId} not found`);
  }

  if (game.moves.length === 0) {
    throw new Error(`Game ${gameId} has no moves`);
  }

  await prisma.chessGame.update({
    where: { id: gameId },
    data: { analysisStatus: 'analyzing', analysisProgress: 0, analysisDepth: depth },
  });

  const fensBefore = game.moves.map((m) => m.fenBefore);
  const fenFinal = game.moves[game.moves.length - 1].fenAfter;

  try {
    const results = await analyzePositions(fensBefore, fenFinal, depth, (current, total) => {
      // Update progress every 3 moves
      if (current % 3 === 0 || current === total) {
        const pct = Math.min(95, Math.round((current / total) * 90));
        void prisma.chessGame
          .update({ where: { id: gameId }, data: { analysisProgress: pct } })
          .catch(() => undefined);
      }
    });

    // Sauvegarde les analyses
    for (let i = 0; i < results.length; i++) {
      const move = game.moves[i];
      const res = results[i];
      const classification = classifyMove(res, move.uci);

      await prisma.moveAnalysis.upsert({
        where: { chessMoveId: move.id },
        create: {
          chessGameId: gameId,
          chessMoveId: move.id,
          depth,
          multipv: 1,
          evalBeforeCp: res.evalBefore.cp,
          evalAfterCp: res.evalAfter.cp,
          cpLoss: res.cpLoss,
          bestMoveUci: res.bestMove,
          bestLine: res.bestLine,
          classification,
        },
        update: {
          depth,
          evalBeforeCp: res.evalBefore.cp,
          evalAfterCp: res.evalAfter.cp,
          cpLoss: res.cpLoss,
          bestMoveUci: res.bestMove,
          bestLine: res.bestLine,
          classification,
        },
      });
    }

    await prisma.chessGame.update({
      where: { id: gameId },
      data: {
        analysisStatus: 'completed',
        analysisProgress: 100,
        analyzedAt: new Date(),
        analysisError: null,
      },
    });

    logger.info({ gameId, moves: results.length }, 'Game analysis completed');
  } catch (err) {
    logger.error({ err, gameId }, 'Game analysis failed');
    await prisma.chessGame.update({
      where: { id: gameId },
      data: {
        analysisStatus: 'failed',
        analysisError: err instanceof Error ? err.message : 'Unknown error',
      },
    });
    throw err;
  }
}
