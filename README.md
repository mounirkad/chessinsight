# ChessInsight — Complete Project Documentation

AI-powered chess game review platform. Import a PGN, let Stockfish analyze every move, and get accuracy scores, move classifications, an evaluation graph and a personalized game report — with an interactive chessboard.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Setup](#setup)
6. [Backend](#backend)
7. [Frontend](#frontend)
8. [Database Schema](#database-schema)
9. [API Reference](#api-reference)
10. [Features](#features)
11. [Classification System](#classification-system)
12. [Accuracy Formula](#accuracy-formula)
13. [Development](#development)
14. [Troubleshooting](#troubleshooting)
15. [License](#license)

---

## Overview

ChessInsight takes a chess game in PGN format, parses it with `chess.js`, stores the moves in PostgreSQL, and analyzes every position with Stockfish. Each move is classified (brilliant / great / best / excellent / good / book / inaccuracy / mistake / blunder / missed_win), and the platform computes per-player accuracy, phase performance, and a personalized report.

The UI shows an interactive board (chessground), a color-coded move list, an evaluation graph (Recharts), and a full game review dashboard.

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ React + TypeScript + Tailwind + shadcn/ui                    │
│ ├─ ImportGamePanel (paste / upload PGN, live preview)        │
│ ├─ ChessBoard (chessground + badge + arrows)                 │
│ ├─ MoveList (color-coded SAN, clickable)                     │
│ ├─ EvalBar (vertical evaluation bar)                         │
│ ├─ EvalGraph (Recharts area chart)                           │
│ └─ GameReviewDashboard (accuracy, classifications, report)   │
└───────────────┬──────────────────────────────────────────────┘
                │ REST (fetch → Vite proxy /api → :3000)
┌───────────────▼──────────────────────────────────────────────┐
│ Node.js + Express + TypeScript                               │
│ ├─ PgnParser (chess.js, authoritative)                       │
│ ├─ PgnImportService (persist game + moves)                   │
│ ├─ OpeningDetection (longest-prefix ECO matching)            │
│ ├─ StockfishEngine (UCI wrapper, spawns the binary)          │
│ ├─ StockfishAnalysis (position eval, white perspective)      │
│ ├─ MoveClassification (cpLoss thresholds)                    │
│ ├─ GameAccuracy (Lichess win-prob + accuracy formula)        │
│ ├─ GameReview (strengths, weaknesses, key moments)           │
│ └─ AnalysisOrchestrator (background analysis, progress)      │
└───────────────┬──────────────────────────────────────────────┘
                │
     PostgreSQL (Prisma) + Stockfish binary (UCI)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS 4, shadcn/ui (Base UI, Nova preset), chessground 9, Recharts 3, chess.js 1.4 |
| Backend | Node.js 24, Express 5, TypeScript 5.9, Prisma 7 + `@prisma/adapter-pg`, Zod, Pino, Helmet, CORS |
| Database | PostgreSQL 16 (port 5432) |
| Engine | Stockfish 19 (UCI binary) |
| Auth | Not yet implemented (JWT planned) |
| Queue | Not yet implemented (BullMQ planned) |

---

## Project Structure

```text
chessinsight/
├── README.md
├── .gitignore
│
├── backend/
│   ├── bin/
│   │   └── stockfish.exe              # Stockfish binary (not committed)
│   ├── prisma/
│   │   ├── schema.prisma              # 6 models
│   │   └── migrations/
│   ├── src/
│   │   ├── index.ts                   # Server entry point
│   │   ├── app.ts                     # Express app (routes + middlewares)
│   │   ├── config/
│   │   │   └── env.ts                 # Zod-validated env
│   │   ├── lib/
│   │   │   ├── prisma.ts              # PrismaClient + pg adapter
│   │   │   └── logger.ts              # Pino
│   │   ├── data/
│   │   │   └── openings.ts            # ~55 ECO openings
│   │   ├── exceptions/
│   │   │   └── InvalidPgnError.ts
│   │   ├── middleware/
│   │   │   ├── validate.ts            # Zod body validation
│   │   │   └── error.ts               # Global error handler
│   │   ├── schemas/
│   │   │   └── import.ts              # ImportGameSchema
│   │   ├── services/
│   │   │   ├── pgn/
│   │   │   │   ├── parser.ts          # chess.js → ParsedPgn
│   │   │   │   └── importService.ts   # Persist game + moves
│   │   │   ├── opening/
│   │   │   │   └── OpeningDetectionService.ts
│   │   │   ├── stockfish/
│   │   │   │   ├── StockfishEngine.ts            # UCI wrapper
│   │   │   │   └── StockfishAnalysisService.ts   # Analyze positions
│   │   │   ├── classification/
│   │   │   │   └── MoveClassificationService.ts
│   │   │   ├── accuracy/
│   │   │   │   └── GameAccuracyService.ts
│   │   │   ├── review/
│   │   │   │   └── GameReviewService.ts
│   │   │   └── analysis/
│   │   │       └── AnalysisOrchestrator.ts
│   │   ├── controllers/
│   │   │   ├── game.resource.ts
│   │   │   ├── gameImport.controller.ts
│   │   │   ├── analysis.controller.ts
│   │   │   └── review.controller.ts
│   │   ├── routes/
│   │   │   ├── games.ts
│   │   │   ├── analysis.ts
│   │   │   └── review.ts
│   │   └── scripts/
│   │       └── testEngine.ts          # Standalone Stockfish test
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── index.html
    ├── vite.config.ts                 # /api proxy → :3000, @ alias
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── components.json                # shadcn/ui config
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx                    # Views: history / import / viewer
        ├── index.css                  # Tailwind + custom tokens
        ├── lib/
        │   ├── utils.ts               # cn helper (shadcn)
        │   ├── api/
        │   │   ├── games.ts           # importGame
        │   │   ├── analysis.ts        # startAnalysis, getAnalysis
        │   │   └── review.ts          # getReview
        │   └── chess/
        │       └── replay.ts          # getPositionAtPly
        └── components/
            ├── ui/                    # shadcn (button, card, badge, ...)
            ├── import/
            │   └── ImportGamePanel.tsx
            ├── board/
            │   ├── ChessBoard.tsx     # chessground wrapper
            │   ├── MoveList.tsx       # Colored SAN
            │   ├── EvalBar.tsx
            │   ├── ClassificationBadge.tsx
            │   └── GameViewer.tsx     # Orchestrator
            └── review/
                ├── AccuracyCard.tsx
                ├── ClassificationCounts.tsx
                ├── EvalGraph.tsx
                └── GameReviewDashboard.tsx
```

---

## Setup

### Prerequisites

- Node.js 20+ (tested on 24)
- PostgreSQL 16 (port 5432)
- Stockfish binary (https://stockfishchess.org/download/)

### 1. PostgreSQL

Create the database:

```sql
CREATE DATABASE chessinsight;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env → set DATABASE_URL with your postgres password
npx prisma migrate dev
npm run dev            # → http://localhost:3000
```

### 3. Stockfish

Download the Windows binary from https://stockfishchess.org/download/ and place it at:

```text
backend/bin/stockfish.exe
```

Verify:

```powershell
.\bin\stockfish.exe
# should print "Stockfish 19 by the Stockfish developers..."
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev            # → http://localhost:5173
```

Open http://localhost:5173.

---

## Backend

### Environment variables (`backend/.env`)

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/chessinsight?schema=public"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
STOCKFISH_PATH=./bin/stockfish.exe
STOCKFISH_DEPTH=16
```

### Scripts (`backend/package.json`)

| Script | Command |
|---|---|
| `dev` | `tsx watch src/index.ts` |
| `build` | `tsc -p tsconfig.json` |
| `start` | `node dist/index.js` |
| `prisma:generate` | `prisma generate` |
| `prisma:migrate` | `prisma migrate dev` |
| `prisma:studio` | `prisma studio` |
| `typecheck` | `tsc --noEmit` |

### Engine

`StockfishEngine` spawns the binary and speaks UCI:

1. `uci` → `uciok`
2. `isready` → `readyok`
3. `ucinewgame`
4. `setoption name MultiPV value N`
5. `position fen <FEN>`
6. `go depth <D>`
7. Parses `info ... score cp|mate ... pv ...` lines
8. Resolves on `bestmove`

`analyze()` returns:

```ts
{ cp: number | null, mateIn: number | null, bestMove: string, pv: string[], depth: number }
```

### Perspective normalization

Stockfish returns evaluations from the side to move. `StockfishAnalysisService` multiplies by +1 if White is to move and -1 if Black is to move, so all `evalBeforeCp` / `evalAfterCp` values are from White's perspective.

### cpLoss

For each move:

- White to move: `cpLoss = max(0, evalBeforeCp - evalAfterCp)`
- Black to move: `cpLoss = max(0, evalAfterCp - evalBeforeCp)`

---

## Frontend

### Vite config (`frontend/vite.config.ts`)

- Alias `@` → `./src`
- Proxy `/api` → `http://localhost:3000`
- Tailwind v4 via `@tailwindcss/vite`

### Design tokens (`frontend/src/index.css`)

```css
@theme {
  --color-navy-950: #0a0f1e;
  --color-navy-900: #0f172a;
  --color-navy-800: #1a2440;

  --color-move-brilliant: #a855f7;
  --color-move-great: #22c55e;
  --color-move-best: #16a34a;
  --color-move-excellent: #4ade80;
  --color-move-good: #86efac;
  --color-move-book: #cbd5e1;
  --color-move-inaccuracy: #facc15;
  --color-move-mistake: #f97316;
  --color-move-blunder: #ef4444;
  --color-move-missed-win: #dc2626;
}
```

### Views (`App.tsx`)

State: `view: 'history' | 'import' | 'viewer'` + `viewer: { pgn, gameId } | null`.

- `history` → `GameHistoryList` (not yet implemented)
- `import` → `ImportGamePanel`
- `viewer` → `GameViewer`

### Board (`ChessBoard.tsx`)

- Uses chessground (CSS imported from `chessground/assets/`)
- Props: `fen`, `orientation`, `lastMove`, `check`, `viewOnly`, `shapes`
- `shapes` → `drawable.autoShapes` for arrows (best move = blue, played move = green/yellow/orange/red)

### Replay (`lib/chess/replay.ts`)

```ts
getPositionAtPly(sanMoves: string[], ply: number): ReplayState
```

Replays the SAN moves with chess.js and returns `{ fen, lastMove, turn, check, checkmate }`.

### MoveList

- Pairs moves as [white, black]
- Applies `CLASS_COLORS` + `CLASS_SYMBOLS` when `analysisByPly` has the ply
- Active ply → `bg-emerald-500/20`

### EvalGraph

Recharts `AreaChart`:

- X axis = ply
- Y axis = eval in cp (clamped to -1000..1000)
- Fill gradient: green above 0, red below 0
- Click on a point → `onSelectPly(ply)`

### Badge + arrows

`ClassificationBadge` overlays the top-left of the board:

```text
[?? Blunder]  [Bc5]  [-7.18 −13.19]
```

Arrows via chessground `drawable.autoShapes`:

- Blue: `best_move_uci` (Stockfish recommendation)
- Colored: `uci` (played move) — green/yellow/orange/red depending on classification

---

## Database Schema

6 tables (Prisma).

### `users`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK, autoincrement |
| email | String | unique |
| name | String? | |
| created_at / updated_at | DateTime | |

(Auth + `passwordHash` are planned — not yet in the schema.)

### `chess_games`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK |
| user_id | Int? | FK users (nullable) |
| pgn | Text | Raw PGN |
| white_player / black_player | String | |
| white_elo / black_elo | Int? | |
| result | String(7) | `1-0` / `0-1` / `1/2-1/2` / `*` |
| eco | String(3)? | |
| opening_name | String? | |
| time_control | String(32)? | |
| ply_count / total_moves | Int | |
| initial_fen | String? | |
| source | String(16) | paste / upload / url |
| analysis_status | String(16) | pending / analyzing / completed / failed |
| analysis_depth / analysis_multipv | Int? | |
| analysis_progress | Int | 0-100 |
| analysis_error | String? | |
| analyzed_at | DateTime? | |

### `chess_moves`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id | Int | FK chess_games (cascade) |
| ply | Int | 1-based half-move index |
| move_number | Int | Full move number |
| color | String(1) | `w` / `b` |
| san / uci | String | |
| fen_before / fen_after | String(100) | |
| is_capture / is_check / is_checkmate / is_castling / is_promotion / is_en_passant | Boolean | |
| clock_ms | Int? | From `[%clk ...]` comments |

Unique: `(chess_game_id, ply)`

### `move_analyses`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id / chess_move_id | Int | FK (unique) |
| depth / multipv | Int | |
| eval_before_cp / eval_after_cp / cp_loss | Int? | White perspective |
| win_prob_before / win_prob_after | Float? | Available, not yet computed |
| best_move_uci / best_move_san | String? | |
| best_line | Json? | Array of UCI moves |
| classification | String(16)? | |
| tactical_context | Json? | |
| explanation | Text? | |
| continuation | Json? | |

### `game_reviews`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id | Int | FK (unique) |
| white_accuracy / black_accuracy | Float | |
| classification_counts | Json | `{ white: {...}, black: {...} }` |
| phase_performance | Json | Array of `{ phase, fromPly, toPly, whiteAccuracy, blackAccuracy }` |
| report | Json | `PersonalizedReport` |
| engine_depth | Int | |

### `player_statistics`

| Column | Type | Notes |
|---|---|---|
| id | Int | PK |
| user_id | Int | FK (unique) |
| games_analyzed | Int | |
| average_accuracy | Float? | |
| classification_totals | Json? | |
| recurring_mistakes | Json? | |
| accuracy_history | Json? | |

(Not yet populated — planned with Auth.)

---

## API Reference

Base: `http://localhost:3000/api`

### Games

#### `POST /games/import`

Import a PGN.

Body:

```json
{
  "pgn": "[White \"Alice\"]\n[Black \"Bob\"]\n[Result \"1-0\"]\n\n1. e4 e5 1-0",
  "source": "paste"
}
```

Response `201`:

```json
{
  "data": {
    "id": 17,
    "white_player": "Alice",
    "black_player": "Bob",
    "result": "1-0",
    "eco": "C20",
    "opening_name": "King's Pawn Game",
    "ply_count": 2,
    "total_moves": 1,
    "analysis_status": "pending",
    "created_at": "2026-12-16T10:00:00.000Z"
  }
}
```

#### `GET /games`

List all games (not yet implemented in this version).

#### `GET /games/:id`

Get a single game with its PGN (not yet implemented).

### Analysis

#### `POST /games/:id/analyze`

Start Stockfish analysis in the background (`setImmediate`).

Response `202`:

```json
{ "message": "Analysis started", "gameId": 17 }
```

Response `409` if the game is already being analyzed.

#### `GET /games/:id/analysis`

Get the analysis status and per-move results.

Response `200`:

```json
{
  "data": {
    "id": 17,
    "analysis_status": "completed",
    "analysis_progress": 100,
    "analysis_depth": 16,
    "analysis_error": null,
    "analyzed_at": "2026-12-16T11:38:55.695Z",
    "moves": [
      {
        "ply": 1,
        "san": "e4",
        "uci": "e2e4",
        "classification": "best",
        "eval_before_cp": 39,
        "eval_after_cp": 32,
        "cp_loss": 7,
        "best_move_uci": "e2e4"
      }
    ]
  }
}
```

### Review

#### `GET /games/:id/review`

Compute (or fetch the cached) game review.

Response `200`:

```json
{
  "data": {
    "white_accuracy": 37.4,
    "black_accuracy": 35.8,
    "classification_counts": {
      "white": { "brilliant": 0, "great": 0, "best": 10, "excellent": 1, "good": 0, "book": 0, "inaccuracy": 7, "mistake": 5, "blunder": 3, "missed_win": 0 },
      "black": { "...": "..." }
    },
    "phase_performance": [
      { "phase": "opening", "fromPly": 1, "toPly": 20, "whiteAccuracy": 60.1, "blackAccuracy": 58.2 }
    ],
    "report": {
      "overall": "...",
      "whiteStrengths": ["..."],
      "whiteWeaknesses": ["..."],
      "blackStrengths": ["..."],
      "blackWeaknesses": ["..."],
      "keyMoments": [
        { "ply": 45, "san": "Bc5", "classification": "blunder", "color": "w", "evalBeforeCp": 601, "evalAfterCp": -718, "cpLoss": 1319 }
      ],
      "biggestMistake": {},
      "bestMove": {},
      "missedWins": [],
      "phasePerformance": [],
      "recommendations": ["..."]
    },
    "engine_depth": 16
  }
}
```

Response `409` if the game has not been analyzed yet.

---

## Features

| Feature | Status |
|---|---|
| Import PGN (paste + upload) | ✅ |
| Live preview (players, Elo, ECO, moves) | ✅ |
| Opening detection (ECO + name) | ✅ |
| Interactive chessboard (chessground) | ✅ |
| Navigation (buttons + keyboard + click on move) | ✅ |
| Move list color-coded by classification | ✅ |
| Stockfish analysis per position (configurable depth) | ✅ |
| Background analysis with progress bar | ✅ |
| Move classification (10 categories) | ✅ |
| Accuracy per player | ✅ |
| Eval graph (Recharts) | ✅ |
| Personalized report (strengths, weaknesses, key moments) | ✅ |
| Classification badge on board | ✅ |
| Best move + played move arrows on board | ✅ |
| Game history list (no auth) | ⏳ planned |
| Auth (JWT) + user-specific games | ⏳ planned |
| PlayerStatistics (aggregates) | ⏳ planned |
| BullMQ (Redis queue) | ⏳ planned |
| Explanation text per move (engine + tactics) | ⏳ planned |
| MultiPV exploration | ⏳ planned |

---

## Classification System

Thresholds (in `MoveClassificationService.ts`):

```ts
export const THRESHOLDS = {
  excellent: 10,      // cpLoss <= 10
  good: 30,           // cpLoss <= 30
  inaccuracy: 80,     // cpLoss <= 80
  mistake: 200,       // cpLoss <= 200
  blunder: 999999,    // > 200
};
```

Logic:

```ts
function classifyMove(m, playedUci) {
  if (playedUci === m.bestMove) return 'best';
  if (cpLoss <= 10)  return 'excellent';
  if (cpLoss <= 30)  return 'good';
  if (cpLoss <= 80)  return 'inaccuracy';
  if (cpLoss <= 200) return 'mistake';
  return 'blunder';
}
```

The categories `brilliant`, `great`, `book` and `missed_win` are defined in the enum but not yet produced (planned).

---

## Accuracy Formula

Based on Lichess:

```ts
// Win probability from centipawns (white perspective)
winProb(cp) = 1 / (1 + exp(-0.00368208 * cp))

// Accuracy for a single move from cpLoss
moveAccuracy(cpLoss) = 103.1668 * exp(-0.04354 * cpLoss) - 3.1669
```

Player accuracy = average of `moveAccuracy(cpLoss)` over their moves.

Phases:

- Opening: ply 1 → 20
- Middlegame: ply 21 → 60
- Endgame: ply 61+

Each phase computes White and Black accuracy independently.

---

## Development

### Stockfish test

```powershell
cd backend
npx tsx src\scripts\testEngine.ts
```

Expected output:

```text
Initial position: { cp: 32, mateIn: null, bestMove: 'e2e4', pv: [...], depth: 12 }
After 1. e4: { cp: -31, mateIn: null, bestMove: 'c7c5', pv: [...], depth: 12 }
```

### Prisma Studio

```powershell
cd backend
npx prisma studio
# → http://localhost:5555
```

### TypeScript check

```powershell
cd backend; npx tsc --noEmit
cd ../frontend; npx tsc --noEmit
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `Cannot find module 'chessground'` | Run `npm install chessground` in `frontend/` |
| Board invisible | Add `w-[min(560px,80vw)] shrink-0` to the board container (flex collapse fix) |
| `spawn ./bin/stockfish.exe ENOENT` | Stockfish binary missing → place it at `backend/bin/stockfish.exe` |
| `Can't reach database server` | `Start-Service postgresql-x64-16` |
| `password authentication failed` | Check `DATABASE_URL` in `backend/.env` |
| `Environment variable not found: DATABASE_URL` | `.env` not loaded → check the file is at `backend/.env` |
| `P1012 datasource url no longer supported` | Prisma 7: move the URL to `prisma.config.ts` (`datasource.url: env('DATABASE_URL')`) |
| `TS5102 Option 'baseUrl' has been removed` | TypeScript 7: remove `baseUrl`, keep only `paths: { "@/*": ["./src/*"] }` |
| `PrismaClientInitializationError` | Prisma 7 requires an adapter: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` |
| Analysis stuck at 0% | Check backend logs, the Stockfish binary, and `GET /api/games/:id/analysis` |
| `409 Game is not analyzed yet` | Click the Analyze button first, then call `GET /review` |

---

## License

MIT