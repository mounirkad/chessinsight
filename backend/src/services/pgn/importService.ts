import type { Prisma, ChessGame } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { parsePgn } from './parser.js';
import { detectOpening } from '../opening/OpeningDetectionService.js';

export interface ImportGameInput {
  userId: number | null;
  pgn: string;
  source: 'paste' | 'upload' | 'url';
  sourceUrl?: string | null;
}

function parseElo(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value.trim())) return null;
  const elo = Number(value);
  return elo >= 100 && elo <= 4000 ? elo : null;
}

function parseDate(value: string | undefined): Date | null {
  if (!value || value.includes('?')) return null;
  const normalized = value.trim().replace(/\./g, '-');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return null;
  const date = new Date(`${normalized}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function importGame(input: ImportGameInput): Promise<ChessGame> {
  const parsed = parsePgn(input.pgn);
  const h = parsed.headers;
  const detected = detectOpening(parsed.moves);

  const plyCount = parsed.moves.length;
  const totalMoves = Math.ceil(plyCount / 2);

  const movesData: Prisma.ChessMoveCreateManyInput[] = parsed.moves.map((m) => ({
    ply: m.ply,
    moveNumber: m.moveNumber,
    color: m.color,
    san: m.san,
    uci: m.uci,
    fenBefore: m.fenBefore,
    fenAfter: m.fenAfter,
    isCapture: m.isCapture,
    isCheck: m.isCheck,
    isCheckmate: m.isCheckmate,
    isCastling: m.isCastling,
    isPromotion: m.isPromotion,
    isEnPassant: m.isEnPassant,
    clockMs: m.clockMs,
  }));

  return prisma.$transaction(async (tx) => {
    const game = await tx.chessGame.create({
      data: {
        userId: input.userId,
        pgn: input.pgn,
        event: h.Event ?? null,
        site: h.Site ?? null,
        playedOn: parseDate(h.Date),
        round: h.Round ? h.Round.slice(0, 16) : null,
        whitePlayer: h.White ?? 'White',
        blackPlayer: h.Black ?? 'Black',
        whiteElo: parseElo(h.WhiteElo),
        blackElo: parseElo(h.BlackElo),
        result: parsed.result,
        eco: h.ECO ? h.ECO.slice(0, 3).toUpperCase() : (detected?.eco ?? null),
        openingName: h.Opening ?? detected?.name ?? null,
        timeControl: h.TimeControl ? h.TimeControl.slice(0, 32) : null,
        plyCount,
        totalMoves,
        initialFen: parsed.initialFen,
        source: input.source,
        sourceUrl: input.sourceUrl ?? null,
        analysisStatus: 'pending',
      },
    });

    await tx.chessMove.createMany({
      data: movesData.map((m) => ({ ...m, chessGameId: game.id })),
    });

    return tx.chessGame.findUniqueOrThrow({
      where: { id: game.id },
    });
  });
}
