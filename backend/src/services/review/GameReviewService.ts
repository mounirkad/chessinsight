import type { AnalyzedMove } from '../stockfish/StockfishAnalysisService.js';
import type { Classification } from '../classification/MoveClassificationService.js';
import type { AccuracyResult, PhasePerformance } from '../accuracy/GameAccuracyService.js';

export interface KeyMoment {
  ply: number;
  san: string;
  classification: Classification;
  color: 'w' | 'b';
  evalBeforeCp: number | null;
  evalAfterCp: number | null;
  cpLoss: number | null;
}

export interface PersonalizedReport {
  overall: string;
  whiteStrengths: string[];
  whiteWeaknesses: string[];
  blackStrengths: string[];
  blackWeaknesses: string[];
  keyMoments: KeyMoment[];
  biggestMistake: KeyMoment | null;
  bestMove: KeyMoment | null;
  missedWins: KeyMoment[];
  phasePerformance: PhasePerformance[];
  recommendations: string[];
}

function topN<T>(arr: T[], n: number, key: (t: T) => number): T[] {
  return [...arr].sort((a, b) => key(b) - key(a)).slice(0, n);
}

function bottomN<T>(arr: T[], n: number, key: (t: T) => number): T[] {
  return [...arr].sort((a, b) => key(a) - key(b)).slice(0, n);
}

export function buildReport(
  moves: AnalyzedMove[],
  sanMoves: string[],
  classifications: Classification[],
  accuracy: AccuracyResult,
): PersonalizedReport {
  const moments: KeyMoment[] = moves.map((m, i) => ({
    ply: m.ply,
    san: sanMoves[i] ?? '',
    classification: classifications[i] ?? 'good',
    color: m.ply % 2 === 1 ? 'w' : 'b',
    evalBeforeCp: m.evalBefore.cp,
    evalAfterCp: m.evalAfter.cp,
    cpLoss: m.cpLoss,
  }));

  const majorMistakes = moments.filter(
    (m) => m.classification === 'blunder' || m.classification === 'mistake',
  );
  const bestMoves = moments.filter(
    (m) => m.classification === 'brilliant' || m.classification === 'great' || m.classification === 'best',
  );
  const missedWins = moments.filter((m) => m.classification === 'missed_win');

  // Top 3 moments = plus grosses pertes + plus beaux coups
  const keyMoments = topN(
    [...majorMistakes, ...bestMoves],
    3,
    (m) => (m.cpLoss ?? 0) + (m.classification === 'brilliant' ? 200 : 0),
  );

  const biggestMistake =
    majorMistakes.length > 0
      ? topN(majorMistakes, 1, (m) => m.cpLoss ?? 0)[0] ?? null
      : null;

  const bestMove =
    bestMoves.length > 0
      ? bottomN(bestMoves, 1, (m) => m.cpLoss ?? 0)[0] ?? null
      : null;

  const whiteStrengths: string[] = [];
  const whiteWeaknesses: string[] = [];
  const blackStrengths: string[] = [];
  const blackWeaknesses: string[] = [];

  const wc = accuracy.white.counts;
  const bc = accuracy.black.counts;

  if (wc.best + wc.excellent + wc.great + wc.brilliant >= 5) {
    whiteStrengths.push('Strong tactical execution in the opening and middlegame.');
  }
  if (accuracy.white.accuracy > 85) {
    whiteStrengths.push('High overall accuracy — consistently finding good moves.');
  }
  if (wc.blunder + wc.mistake > 3) {
    whiteWeaknesses.push('Several costly mistakes — need to slow down in critical positions.');
  }
  if (wc.inaccuracy > 5) {
    whiteWeaknesses.push('Frequent small inaccuracies — small details matter.');
  }

  if (bc.best + bc.excellent + bc.great + bc.brilliant >= 5) {
    blackStrengths.push('Solid tactical play throughout the game.');
  }
  if (accuracy.black.accuracy > 85) {
    blackStrengths.push('High overall accuracy — consistently finding good moves.');
  }
  if (bc.blunder + bc.mistake > 3) {
    blackWeaknesses.push('Several costly mistakes — need to slow down in critical positions.');
  }
  if (bc.inaccuracy > 5) {
    blackWeaknesses.push('Frequent small inaccuracies — small details matter.');
  }

  // Recommandations
  const recommendations: string[] = [];
  if (wc.blunder + bc.blunder > 0) {
    recommendations.push('Practice blunder prevention: spend more time before moving.');
  }
  if (wc.inaccuracy + bc.inaccuracy > 8) {
    recommendations.push('Sharpen tactical vision with daily puzzles.');
  }
  if (accuracy.white.accuracy < 75 && accuracy.black.accuracy < 75) {
    recommendations.push('Review the opening book for your preferred openings.');
  }
  recommendations.push('Analyze your most frequent mistakes in the Game History section.');

  // Overall
  const avg = (accuracy.white.accuracy + accuracy.black.accuracy) / 2;
  let overall: string;
  if (avg > 85) overall = 'Both players played at a high level, with only a few inaccuracies.';
  else if (avg > 70) overall = 'A solid game with several good moves and a few mistakes.';
  else overall = 'A game with many tactical errors — there is plenty to learn from this one.';

  return {
    overall,
    whiteStrengths,
    whiteWeaknesses,
    blackStrengths,
    blackWeaknesses,
    keyMoments,
    biggestMistake,
    bestMove,
    missedWins,
    phasePerformance: accuracy.phases,
    recommendations,
  };
}
