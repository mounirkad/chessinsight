import { useEffect, useRef } from 'react';
import { Chessground } from 'chessground';
import type { Api } from 'chessground/api';
import type { Key } from 'chessground/types';
import 'chessground/assets/chessground.base.css';
import 'chessground/assets/chessground.brown.css';
import 'chessground/assets/chessground.cburnett.css';

export interface BoardShape {
  orig: string;
  dest: string;
  brush: string;
}

interface ChessBoardProps {
  fen: string;
  orientation: 'white' | 'black';
  lastMove: [string, string] | null;
  check: boolean;
  viewOnly?: boolean;
  shapes?: BoardShape[];
}

export function ChessBoard({
  fen,
  orientation,
  lastMove,
  check,
  viewOnly = true,
  shapes = [],
}: ChessBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const api = Chessground(containerRef.current, {
      fen,
      orientation,
      viewOnly,
      coordinates: true,
      animation: { enabled: true, duration: 200 },
      highlight: { lastMove: true, check: true },
      lastMove: lastMove ? (lastMove as Key[]) : undefined,
      check: check ? true : undefined,
      movable: { free: false, color: undefined },
      drawable: {
        enabled: true,
        visible: true,
        autoShapes: shapes.map((s) => ({
          orig: s.orig as Key,
          dest: s.dest as Key,
          brush: s.brush,
        })),
      },
    });

    apiRef.current = api;

    return () => {
      api.destroy();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    api.set({
      fen,
      orientation,
      viewOnly,
      lastMove: lastMove ? (lastMove as Key[]) : undefined,
      check: check ? true : undefined,
      drawable: {
        autoShapes: shapes.map((s) => ({
          orig: s.orig as Key,
          dest: s.dest as Key,
          brush: s.brush,
        })),
      },
    });
  }, [fen, orientation, lastMove, check, viewOnly, shapes]);

  return (
    <div
      ref={containerRef}
      className="aspect-square w-full overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
    />
  );
}
