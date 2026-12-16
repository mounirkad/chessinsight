import type { AnalyzedMove } from '../stockfish/StockfishAnalysisService.js';

export type Classification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'missed_win';

/**
 * Seuils de perte de centipawns (cpLoss).
 * Configurables ici.
 */
export const THRESHOLDS = {
  /** Perte <= 10 cp → excellent */
  excellent: 10,
  /** Perte <= 30 cp → good */
  good: 30,
  /** Perte <= 80 cp → inaccuracy */
  inaccuracy: 80,
  /** Perte <= 200 cp → mistake */
  mistake: 200,
  /** > 200 cp → blunder */
  blunder: 999999,
} as const;

/**
 * Classifie un coup en fonction de la perte de centipawns et du contexte.
 * Règles simplifiées (à enrichir plus tard avec brillant/great/missed_win).
 */
export function classifyMove(m: AnalyzedMove, playedUci?: string): Classification {
  const loss = m.cpLoss;

  if (loss === null) return 'good';

  // Coup joué = meilleur coup ?
  if (playedUci && m.bestMove && playedUci === m.bestMove) {
    return 'best';
  }

  if (loss <= THRESHOLDS.excellent) return 'excellent';
  if (loss <= THRESHOLDS.good) return 'good';
  if (loss <= THRESHOLDS.inaccuracy) return 'inaccuracy';
  if (loss <= THRESHOLDS.mistake) return 'mistake';
  return 'blunder';
}
