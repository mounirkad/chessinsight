import type { AnalysisMove } from '@/lib/api/analysis';

interface MoveListProps {
  sanMoves: string[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
  analysisByPly?: Map<number, AnalysisMove>;
}

const CLASS_COLORS: Record<string, string> = {
  brilliant: 'text-purple-400',
  great: 'text-emerald-400',
  best: 'text-green-400',
  excellent: 'text-emerald-300',
  good: 'text-emerald-200',
  book: 'text-slate-400',
  inaccuracy: 'text-yellow-400',
  mistake: 'text-orange-400',
  blunder: 'text-red-400',
  missed_win: 'text-red-500',
};

const CLASS_SYMBOLS: Record<string, string> = {
  brilliant: '!!',
  great: '!',
  best: '★',
  excellent: '✓',
  good: '',
  book: '',
  inaccuracy: '?!',
  mistake: '?',
  blunder: '??',
  missed_win: '✗',
};

export function MoveList({ sanMoves, currentPly, onSelectPly, analysisByPly }: MoveListProps) {
  const pairs: Array<{ moveNumber: number; white?: string; black?: string }> = [];
  for (let i = 0; i < sanMoves.length; i += 2) {
    pairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: sanMoves[i],
      black: sanMoves[i + 1],
    });
  }

  return (
    <div className="h-full overflow-y-auto rounded-md border border-white/10 bg-navy-900/40 p-2 font-mono text-sm">
      <div className="grid grid-cols-[2.5rem_1fr_1fr] gap-x-2 gap-y-1">
        {pairs.map((pair, pairIndex) => {
          const whitePly = pairIndex * 2 + 1;
          const blackPly = pairIndex * 2 + 2;
          const whiteActive = currentPly === whitePly;
          const blackActive = currentPly === blackPly;
          const whiteAnalysis = analysisByPly?.get(whitePly);
          const blackAnalysis = analysisByPly?.get(blackPly);

          return (
            <div key={pair.moveNumber} className="contents">
              <span className="text-slate-500">{pair.moveNumber}.</span>
              <button
                type="button"
                onClick={() => pair.white && onSelectPly(whitePly)}
                className={`rounded px-1 text-left transition-colors ${
                  whiteActive ? 'bg-emerald-500/20 text-emerald-300' : 'hover:bg-white/10'
                } ${whiteAnalysis?.classification ? CLASS_COLORS[whiteAnalysis.classification] ?? '' : ''}`}
              >
                {pair.white ?? ''}
                {whiteAnalysis?.classification && CLASS_SYMBOLS[whiteAnalysis.classification] && (
                  <span className="ml-0.5 text-xs">{CLASS_SYMBOLS[whiteAnalysis.classification]}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => pair.black && onSelectPly(blackPly)}
                className={`rounded px-1 text-left transition-colors ${
                  blackActive ? 'bg-emerald-500/20 text-emerald-300' : 'hover:bg-white/10'
                } ${blackAnalysis?.classification ? CLASS_COLORS[blackAnalysis.classification] ?? '' : ''}`}
              >
                {pair.black ?? ''}
                {blackAnalysis?.classification && CLASS_SYMBOLS[blackAnalysis.classification] && (
                  <span className="ml-0.5 text-xs">{CLASS_SYMBOLS[blackAnalysis.classification]}</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
