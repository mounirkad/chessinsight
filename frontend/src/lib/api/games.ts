export interface ImportedGame {
  id: number;
  white_player: string;
  black_player: string;
  white_elo: number | null;
  black_elo: number | null;
  result: string;
  eco: string | null;
  opening_name: string | null;
  ply_count: number;
  total_moves: number;
  analysis_status: string;
  created_at: string;
}

export async function importGame(
  pgn: string,
  source: 'paste' | 'upload' = 'paste',
): Promise<{ data: ImportedGame }> {
  const response = await fetch('/api/games/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ pgn, source }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message ?? 'Unable to import the game.');
  }

  return response.json();
}
