import type { AnalyzedMove } from '../stockfish/StockfishAnalysisService.js';
import type { Classification } from '../classification/MoveClassificationService.js';

/** Formule Lichess : win probability (0..1) pour les blancs à partir des cp */
export function winProb(cp: number): number {
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}

/** Formule Lichess : accuracy (0..100) à partir de la perte en cp */
export function moveAccuracy(cpLoss: number): number {
  return 103.1668 * Math.exp(-0.04354 * cpLoss) - 3.1669;
}

export interface PlayerAccuracy {
  accuracy: number;
  counts: Record<Classification, number>;
}

export interface PhasePerformance {
  phase: 'opening' | 'middlegame' | 'endgame';
  fromPly: number;
  toPly: number;
  whiteAccuracy: number;
  blackAccuracy: number;
}

export interface AccuracyResult {
  white: PlayerAccuracy;
  black: PlayerAccuracy;
  phases: PhasePerformance[];
}

const EMPTY_COUNTS: Record<Classification, number> = {
  brilliant: 0,
  great: 0,
  best: 0,
  excellent: 0,
  good: 0,
  book: 0,
  inaccuracy: 0,
  mistake: 0,
  blunder: 0,
  missed_win: 0,
};

function newCounts(): Record<Classification, number> {
  return { ...EMPTY_COUNTS };
}

function averageAccuracy(accuracies: number[]): number {
  if (accuracies.length === 0) return 0;
  return accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
}

export function computeAccuracy(
  moves: AnalyzedMove[],
  classifications: Classification[],
): AccuracyResult {
  const whiteAccs: number[] = [];
  const blackAccs: number[] = [];
  const whiteCounts = newCounts();
  const blackCounts = newCounts();

  moves.forEach((m, i) => {
    const cls = classifications[i] ?? 'good';
    const isWhite = m.ply % 2 === 1;

    if (isWhite) {
      whiteCounts[cls] += 1;
      if (m.cpLoss !== null) whiteAccs.push(moveAccuracy(m.cpLoss));
    } else {
      blackCounts[cls] += 1;
      if (m.cpLoss !== null) blackAccs.push(moveAccuracy(m.cpLoss));
    }
  });

  // Phases
  const total = moves.length;
  const openingEnd = Math.min(20, total);
  const midEnd = Math.min(60, total);

  const phaseAcc = (from: number, to: number) => {
    const whiteAccsPhase: number[] = [];
    const blackAccsPhase: number[] = [];
    for (let i = from; i < to; i++) {
      const m = moves[i];
      if (m.cpLoss === null) continue;
      const acc = moveAccuracy(m.cpLoss);
      if (m.ply % 2 === 1) whiteAccsPhase.push(acc);
      else blackAccsPhase.push(acc);
    }
    return {
      whiteAccuracy: averageAccuracy(whiteAccsPhase),
      blackAccuracy: averageAccuracy(blackAccsPhase),
    };
  };

  const phases: PhasePerformance[] = [
    {
      phase: 'opening',
      fromPly: 1,
      toPly: openingEnd,
      ...phaseAcc(0, openingEnd),
    },
  ];

  if (total > openingEnd) {
    phases.push({
      phase: 'middlegame',
      fromPly: openingEnd + 1,
      toPly: midEnd,
      ...phaseAcc(openingEnd, midEnd),
    });
  }

  if (total > midEnd) {
    phases.push({
      phase: 'endgame',
      fromPly: midEnd + 1,
      toPly: total,
      ...phaseAcc(midEnd, total),
    });
  }

  return {
    white: {
      accuracy: averageAccuracy(whiteAccs),
      counts: whiteCounts,
    },
    black: {
      accuracy: averageAccuracy(blackAccs),
      counts: blackCounts,
    },
    phases,
  };
}
