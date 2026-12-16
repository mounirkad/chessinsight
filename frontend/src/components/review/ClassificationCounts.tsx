import type { ClassificationCounts as Counts } from '@/lib/api/review';

interface ClassificationCountsProps {
  white: Counts;
  black: Counts;
}

const ROWS: Array<{
  key: keyof Counts;
  label: string;
  symbol: string;
  color: string;
}> = [
  { key: 'brilliant', label: 'Brilliant', symbol: '!!', color: 'text-purple-400' },
  { key: 'great', label: 'Great', symbol: '!', color: 'text-emerald-400' },
  { key: 'best', label: 'Best', symbol: '★', color: 'text-green-400' },
  { key: 'excellent', label: 'Excellent', symbol: '✓', color: 'text-emerald-300' },
  { key: 'good', label: 'Good', symbol: '·', color: 'text-emerald-200' },
  { key: 'book', label: 'Book', symbol: '📖', color: 'text-slate-400' },
  { key: 'inaccuracy', label: 'Inaccuracy', symbol: '?!', color: 'text-yellow-400' },
  { key: 'mistake', label: 'Mistake', symbol: '?', color: 'text-orange-400' },
  { key: 'blunder', label: 'Blunder', symbol: '??', color: 'text-red-400' },
  { key: 'missed_win', label: 'Missed win', symbol: '✗', color: 'text-red-500' },
];

export function ClassificationCounts({ white, black }: ClassificationCountsProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-navy-900/60 p-4">
      <h3 className="mb-3 text-xs uppercase tracking-wide text-slate-400">
        Move classifications
      </h3>
      <div className="grid grid-cols-1 gap-1 text-sm">
        <div className="grid grid-cols-[1fr_3rem_3rem] gap-2 pb-1 text-xs text-slate-500">
          <span />
          <span className="text-right">White</span>
          <span className="text-right">Black</span>
        </div>
        {ROWS.map((row) => {
          const w = white[row.key];
          const b = black[row.key];
          const dim = w === 0 && b === 0;
          return (
            <div
              key={row.key}
              className={`grid grid-cols-[1fr_3rem_3rem] items-center gap-2 rounded px-1 py-0.5 ${
                dim ? 'opacity-40' : ''
              }`}
            >
              <span className={`flex items-center gap-2 ${row.color}`}>
                <span className="inline-block w-6 text-center font-mono text-xs">
                  {row.symbol}
                </span>
                <span className="text-slate-300">{row.label}</span>
              </span>
              <span className="text-right font-mono">{w}</span>
              <span className="text-right font-mono">{b}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
