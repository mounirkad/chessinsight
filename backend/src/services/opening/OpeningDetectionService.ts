import { OPENINGS, normalizeSan, type OpeningEntry } from '../../data/openings.js';
import type { ParsedMove } from '../pgn/parser.js';

export interface DetectedOpening {
  eco: string;
  name: string;
  matchedPlies: number;
}

export function detectOpening(moves: ParsedMove[]): DetectedOpening | null {
  if (moves.length === 0) return null;

  const played = moves.map((m) => normalizeSan(m.san));

  let best: OpeningEntry | null = null;

  for (const opening of OPENINGS) {
    const seq = opening.moves.map(normalizeSan);

    if (seq.length > played.length) continue;

    let isPrefix = true;
    for (let i = 0; i < seq.length; i++) {
      if (played[i] !== seq[i]) {
        isPrefix = false;
        break;
      }
    }
    if (!isPrefix) continue;

    if (!best || seq.length > best.moves.length) {
      best = opening;
    }
  }

  if (!best) return null;

  return {
    eco: best.eco,
    name: best.name,
    matchedPlies: best.moves.length,
  };
}
