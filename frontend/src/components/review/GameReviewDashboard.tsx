import { useEffect, useState } from 'react';
import { getReview, type GameReview } from '@/lib/api/review';
import { AccuracyCard } from './AccuracyCard';
import { ClassificationCounts } from './ClassificationCounts';
import { EvalGraph } from './EvalGraph';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GameReviewDashboardProps {
  gameId: number;
  whiteName: string;
  blackName: string;
  onSelectPly?: (ply: number) => void;
  analysisMoves?: Array<{
    ply: number;
    san: string;
    classification: string | null;
    eval_after_cp: number | null;
  }>;
}

export function GameReviewDashboard({
  gameId,
  whiteName,
  blackName,
  onSelectPly,
  analysisMoves,
}: GameReviewDashboardProps) {
  const [review, setReview] = useState<GameReview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getReview(gameId)
      .then((r) => {
        if (!cancelled) setReview(r);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load review');
      });
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  if (error) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-red-400">{error}</CardContent>
      </Card>
    );
  }

  if (!review) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-slate-400">Loading review…</CardContent>
      </Card>
    );
  }

  const { report } = review;

  return (
    <div className="space-y-6">
      {/* Accuracy */}
      <div className="grid gap-4 md:grid-cols-2">
        <AccuracyCard label={whiteName} accuracy={review.white_accuracy} color="white" />
        <AccuracyCard label={blackName} accuracy={review.black_accuracy} color="black" />
      </div>

      {/* Classifications */}
      <ClassificationCounts
        white={review.classification_counts.white}
        black={review.classification_counts.black}
      />
            {/* Eval graph */}
      {analysisMoves && analysisMoves.length > 0 && (
        <EvalGraph moves={analysisMoves} onSelectPly={onSelectPly} />
      )}

      {/* Overall */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Overall</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-300">
          <p>{report.overall}</p>
          {report.bestMove && (
            <p>
              <span className="text-slate-400">Best move:</span>{' '}
              <Badge variant="secondary">
                {report.bestMove.san} (ply {report.bestMove.ply})
              </Badge>
            </p>
          )}
          {report.biggestMistake && (
            <p>
              <span className="text-slate-400">Biggest mistake:</span>{' '}
              <Badge variant="destructive">
                {report.biggestMistake.san} (ply {report.biggestMistake.ply})
              </Badge>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Strengths / Weaknesses */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{whiteName} — Strengths</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-slate-300">
            {report.whiteStrengths.length === 0 ? (
              <p className="text-slate-500">None noted.</p>
            ) : (
              report.whiteStrengths.map((s, i) => (
                <p key={i}>• {s}</p>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{blackName} — Strengths</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-slate-300">
            {report.blackStrengths.length === 0 ? (
              <p className="text-slate-500">None noted.</p>
            ) : (
              report.blackStrengths.map((s, i) => (
                <p key={i}>• {s}</p>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{whiteName} — Weaknesses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-slate-300">
            {report.whiteWeaknesses.length === 0 ? (
              <p className="text-slate-500">None noted.</p>
            ) : (
              report.whiteWeaknesses.map((s, i) => (
                <p key={i}>• {s}</p>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{blackName} — Weaknesses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-slate-300">
            {report.blackWeaknesses.length === 0 ? (
              <p className="text-slate-500">None noted.</p>
            ) : (
              report.blackWeaknesses.map((s, i) => (
                <p key={i}>• {s}</p>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Key moments */}
      {report.keyMoments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Key moments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {report.keyMoments.map((m) => (
              <button
                key={m.ply}
                type="button"
                onClick={() => onSelectPly?.(m.ply)}
                className="flex w-full items-center justify-between rounded border border-white/5 px-3 py-2 text-left hover:bg-white/5"
              >
                <span>
                  <span className="font-mono">{m.san}</span>
                  <span className="ml-2 text-xs text-slate-500">
                    ply {m.ply} · {m.color === 'w' ? whiteName : blackName}
                  </span>
                </span>
                <span className="text-xs text-slate-400">
                  {m.evalBeforeCp ?? '?'} → {m.evalAfterCp ?? '?'} cp
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">What should you improve next?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-slate-300">
          {report.recommendations.map((r, i) => (
            <p key={i}>• {r}</p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
