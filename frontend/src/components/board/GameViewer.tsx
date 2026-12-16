import { useCallback, useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './ChessBoard';
import { MoveList } from './MoveList';
import { EvalBar } from './EvalBar';
import { ClassificationBadge } from './ClassificationBadge';
import type { BoardShape } from './ChessBoard';
import { GameReviewDashboard } from '@/components/review/GameReviewDashboard';
import { getPositionAtPly } from '@/lib/chess/replay';
import { startAnalysis, getAnalysis, type AnalysisResult } from '@/lib/api/analysis';
import { Button } from '@/components/ui/button';

interface GameViewerProps {
  pgn: string;
  gameId: number;
}

export function GameViewer({ pgn, gameId }: GameViewerProps) {
  const headers = useMemo(() => {
    const chess = new Chess();
    chess.loadPgn(pgn);
    return chess.getHeaders();
  }, [pgn]);
  const whiteName = headers.White ?? 'White';
  const blackName = headers.Black ?? 'Black';

  const sanMoves = useMemo(() => {
    const chess = new Chess();
    chess.loadPgn(pgn);
    return chess.history();
  }, [pgn]);

  const totalPlies = sanMoves.length;

  const [ply, setPly] = useState(0);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const position = useMemo(
    () => getPositionAtPly(sanMoves, ply),
    [sanMoves, ply],
  );

  const goTo = useCallback(
    (next: number) => setPly(Math.max(0, Math.min(totalPlies, next))),
    [totalPlies],
  );

  const flip = useCallback(
    () => setOrientation((o) => (o === 'white' ? 'black' : 'white')),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    void getAnalysis(gameId)
      .then((res) => {
        if (cancelled) return;
        setAnalysis(res);
        if (res.analysis_status === 'analyzing') setAnalyzing(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  useEffect(() => {
    if (!analyzing) return;
    const interval = setInterval(async () => {
      try {
        const res = await getAnalysis(gameId);
        setAnalysis(res);
        if (res.analysis_status !== 'analyzing' && res.analysis_status !== 'pending') {
          setAnalyzing(false);
        }
      } catch {
        // ignore
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [analyzing, gameId]);

  const handleAnalyze = useCallback(async () => {
    setAnalyzing(true);
    try {
      await startAnalysis(gameId);
    } catch (err) {
      setAnalyzing(false);
      console.error(err);
    }
  }, [gameId]);

  const analysisByPly = useMemo(() => {
    const map = new Map<number, NonNullable<AnalysisResult['moves'][number]>>();
    if (!analysis) return map;
    for (const m of analysis.moves) map.set(m.ply, m);
    return map;
  }, [analysis]);

  const evalCp = useMemo(() => {
    if (!analysis) return null;
    if (ply === 0) {
      const first = analysis.moves[0];
      return first?.eval_before_cp ?? null;
    }
    const current = analysisByPly.get(ply);
    return current?.eval_after_cp ?? null;
  }, [analysis, analysisByPly, ply]);
    const currentMove = analysisByPly.get(ply) ?? null;

  // Flèches : coup joué (vert/rouge) + meilleur coup (bleu)
  const shapes = useMemo<BoardShape[]>(() => {
    if (!currentMove) return [];
    const out: BoardShape[] = [];

    // Meilleur coup : flèche bleue
    if (currentMove.best_move_uci && currentMove.best_move_uci.length >= 4) {
      out.push({
        orig: currentMove.best_move_uci.slice(0, 2),
        dest: currentMove.best_move_uci.slice(2, 4),
        brush: 'blue',
      });
    }

    // Coup joué : flèche colorée selon la classification
    if (currentMove.uci && currentMove.uci.length >= 4) {
      const cls = currentMove.classification ?? 'good';
      const brush =
        cls === 'blunder' || cls === 'missed_win'
          ? 'red'
          : cls === 'mistake'
            ? 'orange'
            : cls === 'inaccuracy'
              ? 'yellow'
              : 'green';
      out.push({
        orig: currentMove.uci.slice(0, 2),
        dest: currentMove.uci.slice(2, 4),
        brush,
      });
    }

    return out;
  }, [currentMove]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(ply - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(ply + 1); }
      if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      if (e.key === 'End') { e.preventDefault(); goTo(totalPlies); }
      if (e.key === 'f') { e.preventDefault(); flip(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ply, totalPlies, goTo, flip]);

  return (
    <div className="space-y-6">
      {analysis?.analysis_status === 'completed' && (
                <GameReviewDashboard
          gameId={gameId}
          whiteName={whiteName}
          blackName={blackName}
          onSelectPly={goTo}
          analysisMoves={analysis?.moves ?? []}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="flex items-stretch gap-3">
          <div className="py-1">
            <EvalBar evalCp={evalCp} orientation={orientation} />
          </div>
           <div className="relative w-[min(560px,80vw)] shrink-0">
            <ClassificationBadge
              classification={currentMove?.classification ?? null}
              cpLoss={currentMove?.cp_loss ?? null}
              evalAfterCp={currentMove?.eval_after_cp ?? null}
              san={currentMove?.san ?? null}
            />
            <ChessBoard
              fen={position.fen}
              orientation={orientation}
              lastMove={position.lastMove}
              check={position.check}
              shapes={shapes}
            />
          </div>
        </div>

        <div className="flex min-h-[560px] flex-col gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => goTo(0)} disabled={ply === 0}>
              ⏮
            </Button>
            <Button variant="outline" size="sm" onClick={() => goTo(ply - 1)} disabled={ply === 0}>
              ◀
            </Button>
            <Button variant="outline" size="sm" onClick={() => goTo(ply + 1)} disabled={ply === totalPlies}>
              ▶
            </Button>
            <Button variant="outline" size="sm" onClick={() => goTo(totalPlies)} disabled={ply === totalPlies}>
              ⏭
            </Button>
            <span className="ml-auto text-xs text-slate-400">
              Ply {ply} / {totalPlies}
            </span>
            <Button variant="outline" size="sm" onClick={flip}>
              ⇅
            </Button>
          </div>

          <div className="flex items-center gap-3 rounded-md border border-white/10 bg-navy-900/40 p-3">
            {analysis?.analysis_status === 'completed' ? (
              <span className="text-sm text-emerald-400">
                ✓ Analysed (depth {analysis.analysis_depth})
              </span>
            ) : analyzing ? (
              <>
                <span className="text-sm text-slate-300">Analyzing…</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-navy-800">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${analysis?.analysis_progress ?? 5}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400">
                  {analysis?.analysis_progress ?? 0}%
                </span>
              </>
            ) : (
              <>
                <span className="text-sm text-slate-400">Not analyzed yet.</span>
                <Button size="sm" onClick={handleAnalyze} className="ml-auto">
                  Analyze
                </Button>
              </>
            )}
          </div>

          <div className="min-h-0 flex-1">
            <MoveList
              sanMoves={sanMoves}
              currentPly={ply}
              onSelectPly={goTo}
              analysisByPly={analysisByPly}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
