interface EvalBarProps {
  /** Évaluation en centipawns, point de vue blanc (positif = blanc mieux) */
  evalCp: number | null;
  orientation: 'white' | 'black';
}

export function EvalBar({ evalCp, orientation }: EvalBarProps) {
  // Placeholder : 50/50 tant qu'il n'y a pas d'évaluation
  const whitePercent = evalCp === null ? 50 : clamp(Math.round(50 + (evalCp / 20)), 5, 95);
  const topIsWhite = orientation === 'white';

  return (
    <div className="relative h-full w-3 overflow-hidden rounded-full bg-navy-800 ring-1 ring-white/10">
      {/* Partie blanche */}
      <div
        className="absolute inset-x-0 bottom-0 bg-slate-100 transition-all duration-300"
        style={{ height: topIsWhite ? `${whitePercent}%` : `${100 - whitePercent}%` }}
      />
      {/* Partie noire */}
      <div
        className="absolute inset-x-0 top-0 bg-slate-900 transition-all duration-300"
        style={{ height: topIsWhite ? `${100 - whitePercent}%` : `${whitePercent}%` }}
      />
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
