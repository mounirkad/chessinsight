# ChessInsight — Documentation complète

Plateforme de revue de parties d'échecs assistée par IA. Importez un PGN, laissez Stockfish analyser chaque coup, et obtenez la précision, les classifications, la courbe d'évaluation et un rapport personnalisé — avec un échiquier interactif.

---

## Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Stack technique](#stack-technique)
4. [Structure du projet](#structure-du-projet)
5. [Installation](#installation)
6. [Backend](#backend)
7. [Frontend](#frontend)
8. [Schéma de base de données](#schéma-de-base-de-données)
9. [Référence API](#référence-api)
10. [Fonctionnalités](#fonctionnalités)
11. [Système de classification](#système-de-classification)
12. [Formule de précision](#formule-de-précision)
13. [Développement](#développement)
14. [Dépannage](#dépannage)
15. [Licence](#licence)

---

## Vue d'ensemble

ChessInsight prend une partie au format PGN, la parse avec `chess.js`, stocke les coups dans PostgreSQL, puis analyse chaque position avec Stockfish. Chaque coup est classé (brilliant / great / best / excellent / good / book / inaccuracy / mistake / blunder / missed_win), et la plateforme calcule la précision par joueur, la performance par phase et un rapport personnalisé.

L'interface propose un échiquier interactif (chessground), une liste de coups colorée, un graphique d'évaluation (Recharts) et un tableau de bord complet de revue de partie.

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ React + TypeScript + Tailwind + shadcn/ui                    │
│ ├─ ImportGamePanel (coller / uploader un PGN, aperçu live)   │
│ ├─ ChessBoard (chessground + badge + flèches)                │
│ ├─ MoveList (SAN coloré, cliquable)                          │
│ ├─ EvalBar (barre d'évaluation verticale)                    │
│ ├─ EvalGraph (graphique Recharts)                            │
│ └─ GameReviewDashboard (précision, classifications, rapport) │
└───────────────┬──────────────────────────────────────────────┘
                │ REST (fetch → proxy Vite /api → :3000)
┌───────────────▼──────────────────────────────────────────────┐
│ Node.js + Express + TypeScript                               │
│ ├─ PgnParser (chess.js, source de vérité)                    │
│ ├─ PgnImportService (persistance partie + coups)             │
│ ├─ OpeningDetection (ECO, plus long préfixe)                 │
│ ├─ StockfishEngine (wrapper UCI, spawn du binaire)           │
│ ├─ StockfishAnalysis (évaluation, point de vue des blancs)   │
│ ├─ MoveClassification (seuils de cpLoss)                     │
│ ├─ GameAccuracy (probabilité de gain Lichess + précision)    │
│ ├─ GameReview (forces, faiblesses, moments clés)             │
│ └─ AnalysisOrchestrator (analyse en arrière-plan, progrès)   │
└───────────────┬──────────────────────────────────────────────┘
                │
     PostgreSQL (Prisma) + binaire Stockfish (UCI)
```

---

## Stack technique

| Couche | Technologie |
|---|---|
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS 4, shadcn/ui (Base UI, preset Nova), chessground 9, Recharts 3, chess.js 1.4 |
| Backend | Node.js 24, Express 5, TypeScript 5.9, Prisma 7 + `@prisma/adapter-pg`, Zod, Pino, Helmet, CORS |
| Base de données | PostgreSQL 16 (port 5432) |
| Moteur | Stockfish 19 (binaire UCI) |
| Auth | Non implémentée (JWT prévu) |
| File d'attente | Non implémentée (BullMQ prévu) |

---

## Structure du projet

```text
chessinsight/
├── README.md
├── .gitignore
│
├── backend/
│   ├── bin/
│   │   └── stockfish.exe              # Binaire Stockfish (non commité)
│   ├── prisma/
│   │   ├── schema.prisma              # 6 modèles
│   │   └── migrations/
│   ├── src/
│   │   ├── index.ts                   # Point d'entrée serveur
│   │   ├── app.ts                     # App Express (routes + middlewares)
│   │   ├── config/
│   │   │   └── env.ts                 # Variables d'env validées par Zod
│   │   ├── lib/
│   │   │   ├── prisma.ts              # PrismaClient + adapter pg
│   │   │   └── logger.ts              # Pino
│   │   ├── data/
│   │   │   └── openings.ts            # ~55 ouvertures ECO
│   │   ├── exceptions/
│   │   │   └── InvalidPgnError.ts
│   │   ├── middleware/
│   │   │   ├── validate.ts            # Validation Zod du body
│   │   │   └── error.ts               # Gestionnaire d'erreurs global
│   │   ├── schemas/
│   │   │   └── import.ts              # ImportGameSchema
│   │   ├── services/
│   │   │   ├── pgn/
│   │   │   │   ├── parser.ts          # chess.js → ParsedPgn
│   │   │   │   └── importService.ts   # Persistance partie + coups
│   │   │   ├── opening/
│   │   │   │   └── OpeningDetectionService.ts
│   │   │   ├── stockfish/
│   │   │   │   ├── StockfishEngine.ts            # Wrapper UCI
│   │   │   │   └── StockfishAnalysisService.ts   # Analyse des positions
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
│   │       └── testEngine.ts          # Test autonome de Stockfish
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── index.html
    ├── vite.config.ts                 # Proxy /api → :3000, alias @
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── components.json                # Config shadcn/ui
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx                    # Vues : history / import / viewer
        ├── index.css                  # Tailwind + tokens custom
        ├── lib/
        │   ├── utils.ts               # Helper cn (shadcn)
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
            │   ├── ChessBoard.tsx     # Wrapper chessground
            │   ├── MoveList.tsx       # SAN coloré
            │   ├── EvalBar.tsx
            │   ├── ClassificationBadge.tsx
            │   └── GameViewer.tsx     # Orchestrateur
            └── review/
                ├── AccuracyCard.tsx
                ├── ClassificationCounts.tsx
                ├── EvalGraph.tsx
                └── GameReviewDashboard.tsx
```

---

## Installation

### Prérequis

- Node.js 20+ (testé sur 24)
- PostgreSQL 16 (port 5432)
- Binaire Stockfish (https://stockfishchess.org/download/)

### 1. PostgreSQL

Créer la base de données :

```sql
CREATE DATABASE chessinsight;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# éditer .env → renseigner DATABASE_URL avec votre mot de passe postgres
npx prisma migrate dev
npm run dev            # → http://localhost:3000
```

### 3. Stockfish

Téléchargez le binaire Windows sur https://stockfishchess.org/download/ et placez-le ici :

```text
backend/bin/stockfish.exe
```

Vérification :

```powershell
.\bin\stockfish.exe
# doit afficher "Stockfish 19 by the Stockfish developers..."
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev            # → http://localhost:5173
```

Ouvrez http://localhost:5173.

---

## Backend

### Variables d'environnement (`backend/.env`)

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/chessinsight?schema=public"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
STOCKFISH_PATH=./bin/stockfish.exe
STOCKFISH_DEPTH=16
```

### Scripts (`backend/package.json`)

| Script | Commande |
|---|---|
| `dev` | `tsx watch src/index.ts` |
| `build` | `tsc -p tsconfig.json` |
| `start` | `node dist/index.js` |
| `prisma:generate` | `prisma generate` |
| `prisma:migrate` | `prisma migrate dev` |
| `prisma:studio` | `prisma studio` |
| `typecheck` | `tsc --noEmit` |

### Moteur

`StockfishEngine` lance le binaire et dialogue en UCI :

1. `uci` → `uciok`
2. `isready` → `readyok`
3. `ucinewgame`
4. `setoption name MultiPV value N`
5. `position fen <FEN>`
6. `go depth <D>`
7. Parse les lignes `info ... score cp|mate ... pv ...`
8. Résout sur `bestmove`

`analyze()` retourne :

```ts
{ cp: number | null, mateIn: number | null, bestMove: string, pv: string[], depth: number }
```

### Normalisation de la perspective

Stockfish renvoie l'évaluation du point de vue du camp qui joue. `StockfishAnalysisService` multiplie par +1 si les blancs jouent, -1 si les noirs jouent : tous les `evalBeforeCp` / `evalAfterCp` sont donc du point de vue des blancs.

### cpLoss

Pour chaque coup :

- Blancs au trait : `cpLoss = max(0, evalBeforeCp - evalAfterCp)`
- Noirs au trait : `cpLoss = max(0, evalAfterCp - evalBeforeCp)`

---

## Frontend

### Config Vite (`frontend/vite.config.ts`)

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

### Vues (`App.tsx`)

État `view : 'history' | 'import' | 'viewer'` + `viewer : { pgn, gameId } | null`.

- `history` → `GameHistoryList` (pas encore implémenté)
- `import` → `ImportGamePanel`
- `viewer` → `GameViewer`

### Échiquier (`ChessBoard.tsx`)

- Utilise chessground (CSS importé depuis `chessground/assets/`)
- Props : `fen`, `orientation`, `lastMove`, `check`, `viewOnly`, `shapes`
- `shapes` → `drawable.autoShapes` pour les flèches (meilleur coup = bleu, coup joué = vert/jaune/orange/rouge)

### Replay (`lib/chess/replay.ts`)

```ts
getPositionAtPly(sanMoves: string[], ply: number): ReplayState
```

Rejoue les coups SAN avec chess.js et retourne `{ fen, lastMove, turn, check, checkmate }`.

### MoveList

- Regroupe les coups par paires [blanc, noir]
- Applique `CLASS_COLORS` + `CLASS_SYMBOLS` quand `analysisByPly` contient le ply
- Ply actif → `bg-emerald-500/20`

### EvalGraph

`AreaChart` Recharts :

- Axe X = ply
- Axe Y = évaluation en cp (borné à -1000..1000)
- Dégradé : vert au-dessus de 0, rouge en dessous
- Clic sur un point → `onSelectPly(ply)`

### Badge + flèches

`ClassificationBadge` s'affiche en haut à gauche de l'échiquier :

```text
[?? Blunder]  [Bc5]  [-7.18 −13.19]
```

Flèches via `drawable.autoShapes` de chessground :

- Bleu : `best_move_uci` (recommandation Stockfish)
- Couleur : `uci` (coup joué) — vert/jaune/orange/rouge selon la classification

---

## Schéma de base de données

6 tables (Prisma).

### `users`

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK, autoincrement |
| email | String | unique |
| name | String? | |
| created_at / updated_at | DateTime | |

(Auth + `passwordHash` prévus — pas encore dans le schéma.)

### `chess_games`

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK |
| user_id | Int? | FK users (nullable) |
| pgn | Text | PGN brut |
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

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id | Int | FK chess_games (cascade) |
| ply | Int | Index de demi-coup, base 1 |
| move_number | Int | Numéro de coup complet |
| color | String(1) | `w` / `b` |
| san / uci | String | |
| fen_before / fen_after | String(100) | |
| is_capture / is_check / is_checkmate / is_castling / is_promotion / is_en_passant | Boolean | |
| clock_ms | Int? | Depuis les commentaires `[%clk ...]` |

Unique : `(chess_game_id, ply)`

### `move_analyses`

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id / chess_move_id | Int | FK (unique) |
| depth / multipv | Int | |
| eval_before_cp / eval_after_cp / cp_loss | Int? | Point de vue des blancs |
| win_prob_before / win_prob_after | Float? | Disponible, pas encore calculé |
| best_move_uci / best_move_san | String? | |
| best_line | Json? | Tableau de coups UCI |
| classification | String(16)? | |
| tactical_context | Json? | |
| explanation | Text? | |
| continuation | Json? | |

### `game_reviews`

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK |
| chess_game_id | Int | FK (unique) |
| white_accuracy / black_accuracy | Float | |
| classification_counts | Json | `{ white: {...}, black: {...} }` |
| phase_performance | Json | Tableau de `{ phase, fromPly, toPly, whiteAccuracy, blackAccuracy }` |
| report | Json | `PersonalizedReport` |
| engine_depth | Int | |

### `player_statistics`

| Colonne | Type | Notes |
|---|---|---|
| id | Int | PK |
| user_id | Int | FK (unique) |
| games_analyzed | Int | |
| average_accuracy | Float? | |
| classification_totals | Json? | |
| recurring_mistakes | Json? | |
| accuracy_history | Json? | |

(Pas encore alimentée — prévue avec l'Auth.)

---

## Référence API

Base : `http://localhost:3000/api`

### Parties

#### `POST /games/import`

Importe un PGN.

Body :

```json
{
  "pgn": "[White \"Alice\"]\n[Black \"Bob\"]\n[Result \"1-0\"]\n\n1. e4 e5 1-0",
  "source": "paste"
}
```

Réponse `201` :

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

Liste toutes les parties (pas encore implémenté dans cette version).

#### `GET /games/:id`

Retourne une partie avec son PGN (pas encore implémenté).

### Analyse

#### `POST /games/:id/analyze`

Lance l'analyse Stockfish en arrière-plan (`setImmediate`).

Réponse `202` :

```json
{ "message": "Analysis started", "gameId": 17 }
```

Réponse `409` si une analyse est déjà en cours.

#### `GET /games/:id/analysis`

Retourne le statut de l'analyse et les résultats par coup.

Réponse `200` :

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

### Revue

#### `GET /games/:id/review`

Calcule (ou récupère depuis le cache) la revue de partie.

Réponse `200` :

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

Réponse `409` si la partie n'est pas encore analysée.

---

## Fonctionnalités

| Fonctionnalité | Statut |
|---|---|
| Import PGN (coller + upload) | ✅ |
| Aperçu live (joueurs, Elo, ECO, coups) | ✅ |
| Détection d'ouverture (ECO + nom) | ✅ |
| Échiquier interactif (chessground) | ✅ |
| Navigation (boutons + clavier + clic sur un coup) | ✅ |
| Liste de coups colorée par classification | ✅ |
| Analyse Stockfish par position (profondeur configurable) | ✅ |
| Analyse en arrière-plan avec barre de progression | ✅ |
| Classification des coups (10 catégories) | ✅ |
| Précision par joueur | ✅ |
| Graphique d'évaluation (Recharts) | ✅ |
| Rapport personnalisé (forces, faiblesses, moments clés) | ✅ |
| Badge de classification sur l'échiquier | ✅ |
| Flèches meilleur coup + coup joué | ✅ |
| Historique des parties (sans auth) | ⏳ prévu |
| Auth (JWT) + parties par utilisateur | ⏳ prévu |
| PlayerStatistics (agrégats) | ⏳ prévu |
| BullMQ (file Redis) | ⏳ prévu |
| Explication textuelle par coup (moteur + tactique) | ⏳ prévu |
| Exploration MultiPV | ⏳ prévu |

---

## Système de classification

Seuils (dans `MoveClassificationService.ts`) :

```ts
export const THRESHOLDS = {
  excellent: 10,      // cpLoss <= 10
  good: 30,           // cpLoss <= 30
  inaccuracy: 80,     // cpLoss <= 80
  mistake: 200,       // cpLoss <= 200
  blunder: 999999,    // > 200
};
```

Logique :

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

Les catégories `brilliant`, `great`, `book` et `missed_win` sont définies dans l'enum mais pas encore produites (prévues).

---

## Formule de précision

Basée sur Lichess :

```ts
// Probabilité de gain à partir des centipions (point de vue des blancs)
winProb(cp) = 1 / (1 + exp(-0.00368208 * cp))

// Précision d'un coup à partir du cpLoss
moveAccuracy(cpLoss) = 103.1668 * exp(-0.04354 * cpLoss) - 3.1669
```

Précision d'un joueur = moyenne de `moveAccuracy(cpLoss)` sur ses coups.

Phases :

- Ouverture : ply 1 → 20
- Milieu de jeu : ply 21 → 60
- Finale : ply 61+

Chaque phase calcule la précision des blancs et des noirs séparément.

---

## Développement

### Test de Stockfish

```powershell
cd backend
npx tsx src\scripts\testEngine.ts
```

Sortie attendue :

```text
Position initiale: { cp: 32, mateIn: null, bestMove: 'e2e4', pv: [...], depth: 12 }
Après 1. e4: { cp: -31, mateIn: null, bestMove: 'c7c5', pv: [...], depth: 12 }
```

### Prisma Studio

```powershell
cd backend
npx prisma studio
# → http://localhost:5555
```

### Vérification TypeScript

```powershell
cd backend; npx tsc --noEmit
cd ../frontend; npx tsc --noEmit
```

---

## Dépannage

| Problème | Solution |
|---|---|
| `Cannot find module 'chessground'` | `npm install chessground` dans `frontend/` |
| Échiquier invisible | Ajouter `w-[min(560px,80vw)] shrink-0` au conteneur de l'échiquier (correctif du flex collapse) |
| `spawn ./bin/stockfish.exe ENOENT` | Binaire Stockfish manquant → le placer dans `backend/bin/stockfish.exe` |
| `Can't reach database server` | `Start-Service postgresql-x64-16` |
| `password authentication failed` | Vérifier `DATABASE_URL` dans `backend/.env` |
| `Environment variable not found: DATABASE_URL` | `.env` non chargé → vérifier qu'il est dans `backend/.env` |
| `P1012 datasource url no longer supported` | Prisma 7 : déplacer l'URL dans `prisma.config.ts` (`datasource.url: env('DATABASE_URL')`) |
| `TS5102 Option 'baseUrl' has been removed` | TypeScript 7 : supprimer `baseUrl`, garder uniquement `paths: { "@/*": ["./src/*"] }` |
| `PrismaClientInitializationError` | Prisma 7 exige un adapter : `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` |
| Analyse bloquée à 0 % | Vérifier les logs backend, le binaire Stockfish et `GET /api/games/:id/analysis` |
| `409 Game is not analyzed yet` | Cliquer d'abord sur Analyze, puis appeler `GET /review` |

---

## Licence

MIT
