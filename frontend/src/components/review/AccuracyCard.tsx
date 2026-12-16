interface AccuracyCardProps {
  label: string;
  accuracy: number;
  color: 'white' | 'black';
}

export function AccuracyCard({ label, accuracy, color }: AccuracyCardProps) {
  const rounded = Math.round(accuracy * 10) / 10;
  const barColor = color === 'white' ? 'bg-slate-100' : 'bg-slate-700';
  const textColor = color === 'white' ? 'text-slate-100' : 'text-slate-300';

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-white/10 bg-navy-900/60 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-xs uppercase tracking-wide text-slate-400">{label}</span>
        <span className={`text-2xl font-semibold ${textColor}`}>{rounded}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-navy-800">
        <div
          className={`h-full ${barColor} transition-all`}
          style={{ width: `${Math.min(100, Math.max(0, accuracy))}%` }}
        />
      </div>
    </div>
  );
}
