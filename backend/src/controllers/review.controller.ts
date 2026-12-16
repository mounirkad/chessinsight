import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { computeAccuracy } from '../services/accuracy/GameAccuracyService.js';
import { buildReport } from '../services/review/GameReviewService.js';
import type { AnalyzedMove, PositionEval } from '../services/stockfish/StockfishAnalysisService.js';
import type { Classification } from '../services/classification/MoveClassificationService.js';

export async function getReviewController(req: Request, res: Response): Promise<void> {
  const gameId = Number(req.params.id);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    res.status(400).json({ message: 'Invalid game id' });
    return;
  }

  const game = await prisma.chessGame.findUnique({
    where: { id: gameId },
    include: {
      moves: { orderBy: { ply: 'asc' }, include: { analysis: true } },
      review: true,
    },
  });

  if (!game) {
    res.status(404).json({ message: 'Game not found' });
    return;
  }

  if (game.analysisStatus !== 'completed') {
    res.status(409).json({ message: 'Game is not analyzed yet' });
    return;
  }

  // Si la review existe déjà en DB, on la renvoie
  if (game.review) {
    res.json({
      data: {
        white_accuracy: game.review.whiteAccuracy,
        black_accuracy: game.review.blackAccuracy,
        classification_counts: game.review.classificationCounts,
        phase_performance: game.review.phasePerformance,
        report: game.review.report,
        engine_depth: game.review.engineDepth,
      },
    });
    return;
  }

  // Sinon, on la calcule
  const analyzed: AnalyzedMove[] = game.moves.map((m) => {
    const a = m.analysis!;
    const evalBefore: PositionEval = {
      cp: a.evalBeforeCp,
      mateIn: null,
      bestMove: a.bestMoveUci ?? '',
      pv: (a.bestLine as string[] | null) ?? [],
      depth: a.depth,
    };
    const evalAfter: PositionEval = {
      cp: a.evalAfterCp,
      mateIn: null,
      bestMove: a.bestMoveUci ?? '',
      pv: [],
      depth: a.depth,
    };
    return {
      ply: m.ply,
      evalBefore,
      evalAfter,
      bestMove: a.bestMoveUci ?? '',
      bestLine: (a.bestLine as string[] | null) ?? [],
      cpLoss: a.cpLoss,
    };
  });

  const classifications: Classification[] = game.moves.map(
    (m) => (m.analysis?.classification as Classification) ?? 'good',
  );
  const sanMoves = game.moves.map((m) => m.san);

  const accuracy = computeAccuracy(analyzed, classifications);
  const report = buildReport(analyzed, sanMoves, classifications, accuracy);

  await prisma.gameReview.upsert({
    where: { chessGameId: gameId },
    create: {
      chessGameId: gameId,
      whiteAccuracy: accuracy.white.accuracy,
      blackAccuracy: accuracy.black.accuracy,
      classificationCounts: {
        white: accuracy.white.counts,
        black: accuracy.black.counts,
      },
      phasePerformance: accuracy.phases,
      report,
      engineDepth: game.analysisDepth ?? 0,
    },
    update: {
      whiteAccuracy: accuracy.white.accuracy,
      blackAccuracy: accuracy.black.accuracy,
      classificationCounts: {
        white: accuracy.white.counts,
        black: accuracy.black.counts,
      },
      phasePerformance: accuracy.phases,
      report,
      engineDepth: game.analysisDepth ?? 0,
    },
  });

  res.json({
    data: {
      white_accuracy: accuracy.white.accuracy,
      black_accuracy: accuracy.black.accuracy,
      classification_counts: {
        white: accuracy.white.counts,
        black: accuracy.black.counts,
      },
      phase_performance: accuracy.phases,
      report,
      engine_depth: game.analysisDepth ?? 0,
    },
  });
}
