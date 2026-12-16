import { env } from '../../config/env.js';
import { logger } from '../../lib/logger.js';
import { StockfishEngine, type EngineEval } from './StockfishEngine.js';

let engineInstance: StockfishEngine | null = null;

export async function getEngine(): Promise<StockfishEngine> {
  if (!engineInstance) {
    engineInstance = new StockfishEngine(env.STOCKFISH_PATH);
    await engineInstance.start();
    logger.info({ path: env.STOCKFISH_PATH }, 'Stockfish engine started');
  }
  return engineInstance;
}

export async function shutdownEngine(): Promise<void> {
  if (engineInstance) {
    await engineInstance.stop();
    engineInstance = null;
  }
}

export interface PositionEval {
  /** Centipawns, point de vue blanc (positif = blanc mieux) */
  cp: number | null;
  /** Coups avant le mat (positif = blanc mat, négatif = noir mat) */
  mateIn: number | null;
  /** Meilleur coup UCI */
  bestMove: string;
  /** Ligne principale UCI */
  pv: string[];
  /** Profondeur */
  depth: number;
}

/**
 * Stockfish donne l'eval du point de vue du trait (side to move).
 * On normalise toujours du point de vue blanc.
 */
function toWhitePerspective(e: EngineEval, fen: string): PositionEval {
  const sideToMove = fen.split(' ')[1]; // 'w' ou 'b'
  const sign = sideToMove === 'w' ? 1 : -1;

  return {
    cp: e.cp === null ? null : e.cp * sign,
    mateIn: e.mateIn === null ? null : e.mateIn * sign,
    bestMove: e.bestMove,
    pv: e.pv,
    depth: e.depth,
  };
}

export interface AnalyzedMove {
  ply: number;
  evalBefore: PositionEval;
  evalAfter: PositionEval;
  bestMove: string;
  bestLine: string[];
  cpLoss: number | null;
}

/**
 * Analyse une liste de positions (FEN avant chaque coup + FEN finale).
 * Retourne, pour chaque coup, l'eval avant et après, le meilleur coup, la ligne.
 */
export async function analyzePositions(
  fensBefore: string[],
  fenFinal: string,
  depth: number = env.STOCKFISH_DEPTH,
  onProgress?: (current: number, total: number) => void,
): Promise<AnalyzedMove[]> {
  const engine = await getEngine();
  const total = fensBefore.length;

  // Évalue toutes les positions avant + la finale
  const evals: PositionEval[] = [];
  for (let i = 0; i < total; i++) {
    const fen = fensBefore[i];
    const raw = await engine.analyze(fen, { depth });
    evals.push(toWhitePerspective(raw, fen));
    onProgress?.(i + 1, total);
  }

  // Position finale
  const finalRaw = await engine.analyze(fenFinal, { depth });
  evals.push(toWhitePerspective(finalRaw, fenFinal));

  // Construit les résultats
  const result: AnalyzedMove[] = [];
  for (let i = 0; i < total; i++) {
    const before = evals[i];
    const after = evals[i + 1];

    // cpLoss = perte de centipawns pour le camp qui a joué
    let cpLoss: number | null = null;
    if (before.cp !== null && after.cp !== null) {
      const fenBefore = fensBefore[i];
      const sideToMove = fenBefore.split(' ')[1]; // celui qui a joué
      // Si c'est aux blancs de jouer avant, l'eval avant est déjà du point de vue blanc
      // L'eval après est aussi du point de vue blanc
      // cpLoss = evalBefore - evalAfter pour les blancs, ou evalAfter - evalBefore pour les noirs
      const loss = sideToMove === 'w'
        ? before.cp - after.cp
        : after.cp - before.cp;
      cpLoss = Math.max(0, loss);
    }

    result.push({
      ply: i + 1,
      evalBefore: before,
      evalAfter: after,
      bestMove: before.bestMove,
      bestLine: before.pv,
      cpLoss,
    });
  }

  return result;
}
