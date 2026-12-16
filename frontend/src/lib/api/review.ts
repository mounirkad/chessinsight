export interface ClassificationCounts {
  brilliant: number;
  great: number;
  best: number;
  excellent: number;
  good: number;
  book: number;
  inaccuracy: number;
  mistake: number;
  blunder: number;
  missed_win: number;
}

export interface PhasePerformance {
  phase: 'opening' | 'middlegame' | 'endgame';
  fromPly: number;
  toPly: number;
  whiteAccuracy: number;
  blackAccuracy: number;
}

export interface KeyMoment {
  ply: number;
  san: string;
  classification: string;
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

export interface GameReview {
  white_accuracy: number;
  black_accuracy: number;
  classification_counts: { white: ClassificationCounts; black: ClassificationCounts };
  phase_performance: PhasePerformance[];
  report: PersonalizedReport;
  engine_depth: number;
}

export async function getReview(gameId: number): Promise<GameReview> {
  const response = await fetch(`/api/games/${gameId}/review`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message ?? 'Unable to fetch review.');
  }
  const payload = await response.json();
  return payload.data as GameReview;
}
