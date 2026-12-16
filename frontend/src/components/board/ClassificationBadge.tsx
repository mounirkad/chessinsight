interface ClassificationBadgeProps {
  classification: string | null;
  cpLoss: number | null;
  evalAfterCp: number | null;
  san: string | null;
}

const CONFIG: Record<
  string,
  { symbol: string; label: string; bg: string; text: string; ring: string }
> = {
  brilliant: { symbol: '!!', label: 'Brilliant', bg: 'bg-purple-500/90', text: 'text-white', ring: 'ring-purple-400' },
  great: { symbol: '!', label: 'Great', bg: 'bg-emerald-500/90', text: 'text-white', ring: 'ring-emerald-400' },
  best: { symbol: '★', label: 'Best', bg: 'bg-green-600/90', text: 'text-white', ring: 'ring-green-400' },
  excellent: { symbol: '✓', label: 'Excellent', bg: 'bg-emerald-400/90', text: 'text-emerald-950', ring: 'ring-emerald-300' },
  good: { symbol: '·', label: 'Good', bg: 'bg-emerald-200/90', text: 'text-emerald-950', ring: 'ring-emerald-200' },
  book: { symbol: '📖', label: 'Book', bg: 'bg-slate-400/90', text: 'text-slate-950', ring: 'ring-slate-300' },
  inaccuracy: { symbol: '?!', label: 'Inaccuracy', bg: 'bg-yellow-400/90', text: 'text-yellow-950', ring: 'ring-yellow-300' },
  mistake: { symbol: '?', label: 'Mistake', bg: 'bg-orange-500/90', text: 'text-white', ring: 'ring-orange-400' },
  blunder: { symbol: '??', label: 'Blunder', bg: 'bg-red-600/90', text: 'text-white', ring: 'ring-red-400' },
  missed_win: { symbol: '✗', label: 'Missed win', bg: 'bg-red-700/90', text: 'text-white', ring: 'ring-red-500' },
};

function formatEval(cp: number | null): string {
  if (cp === null) return '?';
  const pawns = cp / 100;
  return pawns > 0 ? `+${pawns.toFixed(2)}` : pawns.toFixed(2);
}

export function ClassificationBadge({
  classification,
  cpLoss,
  evalAfterCp,
  san,
}: ClassificationBadgeProps) {
  if (!classification) return null;
  const cfg = CONFIG[classification] ?? CONFIG.good;

  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2">
      <div
        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-semibold shadow-lg ring-2 ${cfg.bg} ${cfg.text} ${cfg.ring}`}
      >
        <span className="font-mono">{cfg.symbol}</span>
        <span>{cfg.label}</span>
      </div>
      {san && (
        <div className="rounded-md bg-navy-950/85 px-2 py-1 font-mono text-sm text-slate-100 shadow-lg ring-1 ring-white/20">
          {san}
        </div>
      )}
      <div className="rounded-md bg-navy-950/85 px-2 py-1 font-mono text-xs text-slate-300 shadow-lg ring-1 ring-white/20">
        {formatEval(evalAfterCp)}
        {cpLoss !== null && cpLoss > 0 && (
          <span className="ml-1 text-red-400">−{(cpLoss / 100).toFixed(2)}</span>
        )}
      </div>
    </div>
  );
}
