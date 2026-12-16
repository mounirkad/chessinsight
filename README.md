\# ChessInsight



AI-powered chess game review platform — import a PGN, let Stockfish analyze every move, get a full game review with accuracy, classifications, and an interactive board.



\## Stack



\- \*\*Frontend\*\*: React + TypeScript + Vite + Tailwind CSS + shadcn/ui + chessground + Recharts

\- \*\*Backend\*\*: Node.js + Express + TypeScript + Prisma ORM

\- \*\*Database\*\*: PostgreSQL

\- \*\*Engine\*\*: Stockfish (UCI)




## Setup

### 1. PostgreSQL

Create a database `chessinsight` (PostgreSQL 16 on port 5432).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # then edit DATABASE_URL with your password
npx prisma migrate dev
npm run dev            # → http://localhost:3000


###Requires a Stockfish binary in backend/bin/stockfish.exe (download from https://stockfishchess.org/download/).

3. Frontend
bash
cd frontend
npm install
npm run dev            # → http://localhost:5173


Features
Import PGN (paste or upload) with live preview

Opening detection (ECO + name)

Interactive chessboard (chessground) with navigation

Stockfish analysis per position (configurable depth)

Move classification (brilliant / best / excellent / good / inaccuracy / mistake / blunder)

Accuracy per player (Lichess formula)

Evaluation graph (Recharts)

Personalized game report

Classification badge + arrows on the board

text

Sauvegarde, ferme.

---

## 4. Vérifier que rien de sensible n'est commité

```powershell
cd C:\Users\asus\OneDrive\Bureau\chessinsight
git init
git status