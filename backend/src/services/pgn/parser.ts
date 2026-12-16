import { Chess } from 'chess.js';
import { InvalidPgnError } from '../../exceptions/InvalidPgnError.js';

export type Color = 'w' | 'b';

export interface ParsedMove {
  ply: number;
  moveNumber: number;
  color: Color;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  isCapture: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isCastling: boolean;
  isPromotion: boolean;
  isEnPassant: boolean;
  clockMs: number | null;
}

export interface ParsedPgn {
  headers: Record<string, string>;
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  moves: ParsedMove[];
  initialFen: string | null;
}

const CLOCK_RE = /\[%clk\s+(\d+):(\d{2}):(\d{2})\]/;

function parseClock(comment: string | undefined): number | null {
  if (!comment) return null;
  const match = comment.match(CLOCK_RE);
  if (!match) return null;
  const [, h = '0', m = '0', s = '0'] = match;
  return (Number(h) * 3600 + Number(m) * 60 + Number(s)) * 1000;
}

function normalizeResult(value: string | undefined): ParsedPgn['result'] {
  if (value === '1-0' || value === '0-1' || value === '1/2-1/2') return value;
  return '*';
}

export function parsePgn(pgn: string): ParsedPgn {
  if (typeof pgn !== 'string' || pgn.trim().length === 0) {
    throw new InvalidPgnError('The PGN is empty.');
  }

  const chess = new Chess();

  try {
    chess.loadPgn(pgn);
  } catch (error) {
    throw new InvalidPgnError(
      `Invalid PGN: ${error instanceof Error ? error.message : 'unable to parse moves'}`,
    );
  }

  const headers = chess.getHeaders() as Record<string, string>;
  const history = chess.history({ verbose: true }) as Array<{
    san: string;
    from: string;
    to: string;
    promotion?: string;
    captured?: string;
    flags: string;
    before: string;
    after: string;
    comment?: string;
  }>;

  if (history.length === 0) {
    throw new InvalidPgnError('The PGN contains no moves.');
  }

  const moves: ParsedMove[] = history.map((move, index) => {
    const ply = index + 1;
    const color: Color = ply % 2 === 1 ? 'w' : 'b';

    return {
      ply,
      moveNumber: Math.ceil(ply / 2),
      color,
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      fenBefore: move.before,
      fenAfter: move.after,
      isCapture: Boolean(move.captured),
      isCheck: move.san.includes('+'),
      isCheckmate: move.san.includes('#'),
      isCastling: move.san.startsWith('O-O'),
      isPromotion: Boolean(move.promotion),
      isEnPassant: move.flags.includes('e'),
      clockMs: parseClock(move.comment),
    };
  });

  return {
    headers,
    result: normalizeResult(headers.Result),
    moves,
    initialFen: headers.FEN ?? null,
  };
}
