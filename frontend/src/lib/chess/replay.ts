import { Chess } from 'chess.js';

export interface ReplayState {
  fen: string;
  lastMove: [string, string] | null;
  turn: 'w' | 'b';
  check: boolean;
  checkmate: boolean;
}

/**
 * Reconstruit la position après `ply` coups (0 = position de départ).
 * Renvoie aussi le dernier coup joué (pour le surlignage) et l'état de la position.
 */
export function getPositionAtPly(sanMoves: string[], ply: number): ReplayState {
  const chess = new Chess();
  let lastMove: [string, string] | null = null;

  const clamped = Math.max(0, Math.min(ply, sanMoves.length));

  for (let i = 0; i < clamped; i++) {
    const move = chess.move(sanMoves[i]);
    lastMove = [move.from, move.to];
  }

  return {
    fen: chess.fen(),
    lastMove,
    turn: chess.turn(),
    check: chess.inCheck(),
    checkmate: chess.isCheckmate(),
  };
}
