import type { ChessGame, ChessMove } from '@prisma/client';

type GameWithMoves = ChessGame & { moves?: ChessMove[] };

export function toGameResource(game: GameWithMoves) {
  return {
    id: game.id,
    white_player: game.whitePlayer,
    black_player: game.blackPlayer,
    white_elo: game.whiteElo,
    black_elo: game.blackElo,
    result: game.result,
    eco: game.eco,
    opening_name: game.openingName,
    event: game.event,
    played_on: game.playedOn?.toISOString().slice(0, 10) ?? null,
    time_control: game.timeControl,
    ply_count: game.plyCount,
    total_moves: game.totalMoves,
    analysis_status: game.analysisStatus,
    analyzed_at: game.analyzedAt?.toISOString() ?? null,
    created_at: game.createdAt.toISOString(),

    ...(game.moves
      ? {
          moves: game.moves.map((m) => ({
            id: m.id,
            ply: m.ply,
            move_number: m.moveNumber,
            color: m.color,
            san: m.san,
            uci: m.uci,
            fen_before: m.fenBefore,
            fen_after: m.fenAfter,
            is_capture: m.isCapture,
            is_check: m.isCheck,
            is_checkmate: m.isCheckmate,
            is_castling: m.isCastling,
            is_promotion: m.isPromotion,
            is_en_passant: m.isEnPassant,
            clock_ms: m.clockMs,
          })),
        }
      : {}),
  };
}
