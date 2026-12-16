import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

interface EvalPoint {
  ply: number;
  eval: number;
  classification: string;
  san: string;
}

interface EvalGraphProps {
  moves: Array<{
    ply: number;
    san: string;
    classification: string | null;
    eval_after_cp: number | null;
  }>;
  onSelectPly?: (ply: number) => void;
}

const CLASS_COLORS: Record<string, string> = {
  brilliant: '#a855f7',
  great: '#22c55e',
  best: '#16a34a',
  excellent: '#4ade80',
  good: '#86efac',
  book: '#cbd5e1',
  inaccuracy: '#facc15',
  mistake: '#f97316',
  blunder: '#ef4444',
  missed_win: '#dc2626',
};

export function EvalGraph({ moves, onSelectPly }: EvalGraphProps) {
  const data: EvalPoint[] = moves
    .filter((m) => m.eval_after_cp !== null)
    .map((m) => ({
      ply: m.ply,
      eval: Math.max(-1000, Math.min(1000, m.eval_after_cp ?? 0)),
      classification: m.classification ?? 'good',
      san: m.san,
    }));

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-white/10 bg-navy-900/60 p-4 text-sm text-slate-400">
        No evaluation data available.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-white/10 bg-navy-900/60 p-4">
      <h3 className="mb-2 text-xs uppercase tracking-wide text-slate-400">
        Evaluation graph
      </h3>
      <div className="h-56 w-full">
        <ResponsiveContainer>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            onClick={(e) => {
              if (e && e.activeLabel && typeof onSelectPly === 'function') {
                const ply = Number(e.activeLabel);
                if (Number.isInteger(ply)) onSelectPly(ply);
              }
            }}
          >
            <defs>
              <linearGradient id="evalFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.5} />
                <stop offset="50%" stopColor="#22c55e" stopOpacity={0.1} />
                <stop offset="50%" stopColor="#ef4444" stopOpacity={0.1} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="ply"
              type="number"
              domain={['dataMin', 'dataMax']}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
            />
            <YAxis
              domain={[-1000, 1000]}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
              width={40}
              ticks={[-1000, -500, 0, 500, 1000]}
              tickFormatter={(v) => (v > 0 ? `+${v}` : `${v}`)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 6,
                fontSize: 12,
              }}
              labelFormatter={(ply) => `Ply ${ply}`}
              formatter={(value) => [`${value} cp`, 'Eval']}
            />
            <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="eval"
              stroke="#94a3b8"
              strokeWidth={1.5}
              fill="url(#evalFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
        <span><span className="inline-block h-2 w-2 rounded-full bg-green-500" /> Best / Excellent</span>
        <span><span className="inline-block h-2 w-2 rounded-full bg-yellow-400" /> Inaccuracy</span>
        <span><span className="inline-block h-2 w-2 rounded-full bg-orange-400" /> Mistake</span>
        <span><span className="inline-block h-2 w-2 rounded-full bg-red-500" /> Blunder</span>
      </div>
    </div>
  );
}
