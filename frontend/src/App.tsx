import { useState } from 'react';
import { ImportGamePanel } from '@/components/import/ImportGamePanel';
import { GameViewer } from '@/components/board/GameViewer';
import { Button } from '@/components/ui/button';

interface ImportedGameState {
  pgn: string;
  gameId: number;
}

export default function App() {
  const [game, setGame] = useState<ImportedGameState | null>(null);

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100">
      <header className="border-b border-white/10 bg-navy-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">♞</span>
            <span className="text-lg font-semibold tracking-tight">ChessInsight</span>
          </div>
          <span className="text-xs text-slate-400">AI-Powered Chess Analysis</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {!game ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-semibold tracking-tight">Game Review</h1>
              <p className="mt-2 text-slate-400">
                Import a PGN and let Stockfish break down every move.
              </p>
            </div>
            <ImportGamePanel
              onImported={(pgn, gameId) => setGame({ pgn, gameId })}
            />
          </>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-2xl font-semibold tracking-tight">Game Viewer</h1>
              <Button variant="outline" size="sm" onClick={() => setGame(null)}>
                ← Import another
              </Button>
            </div>
            <GameViewer pgn={game.pgn} gameId={game.gameId} />
          </>
        )}
      </main>
    </div>
  );
}
