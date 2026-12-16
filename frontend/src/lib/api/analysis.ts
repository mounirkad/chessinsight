export interface AnalysisMove {
  ply: number;
  san: string;
  uci: string;
  classification: string | null;
  eval_before_cp: number | null;
  eval_after_cp: number | null;
  cp_loss: number | null;
  best_move_uci: string | null;
}

export interface AnalysisResult {
  id: number;
  analysis_status: string;
  analysis_progress: number;
  analysis_depth: number | null;
  analysis_error: string | null;
  analyzed_at: string | null;
  moves: AnalysisMove[];
}

export async function startAnalysis(gameId: number): Promise<void> {
  const response = await fetch(`/api/games/${gameId}/analyze`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message ?? 'Unable to start analysis.');
  }
}

export async function getAnalysis(gameId: number): Promise<AnalysisResult> {
  const response = await fetch(`/api/games/${gameId}/analysis`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message ?? 'Unable to fetch analysis.');
  }
  const payload = await response.json();
  return payload.data as AnalysisResult;
}
