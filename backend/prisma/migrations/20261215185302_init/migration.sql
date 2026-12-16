-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chess_games" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "pgn" TEXT NOT NULL,
    "event" TEXT,
    "site" TEXT,
    "played_on" DATE,
    "round" VARCHAR(16),
    "white_player" TEXT NOT NULL,
    "black_player" TEXT NOT NULL,
    "white_elo" INTEGER,
    "black_elo" INTEGER,
    "result" VARCHAR(7) NOT NULL,
    "eco" VARCHAR(3),
    "opening_name" TEXT,
    "time_control" VARCHAR(32),
    "ply_count" INTEGER NOT NULL DEFAULT 0,
    "total_moves" INTEGER NOT NULL DEFAULT 0,
    "duration_seconds" INTEGER,
    "initial_fen" TEXT,
    "source" VARCHAR(16) NOT NULL DEFAULT 'paste',
    "source_url" TEXT,
    "analysis_status" VARCHAR(16) NOT NULL DEFAULT 'pending',
    "analysis_depth" INTEGER,
    "analysis_multipv" INTEGER,
    "analysis_progress" INTEGER NOT NULL DEFAULT 0,
    "analysis_error" TEXT,
    "analyzed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chess_games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chess_moves" (
    "id" SERIAL NOT NULL,
    "chess_game_id" INTEGER NOT NULL,
    "ply" INTEGER NOT NULL,
    "move_number" INTEGER NOT NULL,
    "color" VARCHAR(1) NOT NULL,
    "san" VARCHAR(12) NOT NULL,
    "uci" VARCHAR(6) NOT NULL,
    "fen_before" VARCHAR(100) NOT NULL,
    "fen_after" VARCHAR(100) NOT NULL,
    "is_capture" BOOLEAN NOT NULL DEFAULT false,
    "is_check" BOOLEAN NOT NULL DEFAULT false,
    "is_checkmate" BOOLEAN NOT NULL DEFAULT false,
    "is_castling" BOOLEAN NOT NULL DEFAULT false,
    "is_promotion" BOOLEAN NOT NULL DEFAULT false,
    "is_en_passant" BOOLEAN NOT NULL DEFAULT false,
    "clock_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chess_moves_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "move_analyses" (
    "id" SERIAL NOT NULL,
    "chess_game_id" INTEGER NOT NULL,
    "chess_move_id" INTEGER NOT NULL,
    "depth" INTEGER NOT NULL DEFAULT 20,
    "multipv" INTEGER NOT NULL DEFAULT 1,
    "eval_before_cp" INTEGER,
    "eval_after_cp" INTEGER,
    "cp_loss" INTEGER,
    "win_prob_before" DOUBLE PRECISION,
    "win_prob_after" DOUBLE PRECISION,
    "best_move_uci" VARCHAR(6),
    "best_move_san" VARCHAR(12),
    "best_line" JSONB,
    "classification" VARCHAR(16),
    "tactical_context" JSONB,
    "explanation" TEXT,
    "continuation" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "move_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_reviews" (
    "id" SERIAL NOT NULL,
    "chess_game_id" INTEGER NOT NULL,
    "white_accuracy" DOUBLE PRECISION NOT NULL,
    "black_accuracy" DOUBLE PRECISION NOT NULL,
    "classification_counts" JSONB NOT NULL,
    "phase_performance" JSONB NOT NULL,
    "report" JSONB NOT NULL,
    "engine_depth" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "player_statistics" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "games_analyzed" INTEGER NOT NULL DEFAULT 0,
    "average_accuracy" DOUBLE PRECISION,
    "classification_totals" JSONB,
    "recurring_mistakes" JSONB,
    "accuracy_history" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "player_statistics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "chess_games_user_id_created_at_idx" ON "chess_games"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "chess_games_analysis_status_idx" ON "chess_games"("analysis_status");

-- CreateIndex
CREATE UNIQUE INDEX "chess_moves_chess_game_id_ply_key" ON "chess_moves"("chess_game_id", "ply");

-- CreateIndex
CREATE UNIQUE INDEX "move_analyses_chess_move_id_key" ON "move_analyses"("chess_move_id");

-- CreateIndex
CREATE INDEX "move_analyses_chess_game_id_classification_idx" ON "move_analyses"("chess_game_id", "classification");

-- CreateIndex
CREATE UNIQUE INDEX "game_reviews_chess_game_id_key" ON "game_reviews"("chess_game_id");

-- CreateIndex
CREATE UNIQUE INDEX "player_statistics_user_id_key" ON "player_statistics"("user_id");

-- AddForeignKey
ALTER TABLE "chess_games" ADD CONSTRAINT "chess_games_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chess_moves" ADD CONSTRAINT "chess_moves_chess_game_id_fkey" FOREIGN KEY ("chess_game_id") REFERENCES "chess_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "move_analyses" ADD CONSTRAINT "move_analyses_chess_game_id_fkey" FOREIGN KEY ("chess_game_id") REFERENCES "chess_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "move_analyses" ADD CONSTRAINT "move_analyses_chess_move_id_fkey" FOREIGN KEY ("chess_move_id") REFERENCES "chess_moves"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_reviews" ADD CONSTRAINT "game_reviews_chess_game_id_fkey" FOREIGN KEY ("chess_game_id") REFERENCES "chess_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "player_statistics" ADD CONSTRAINT "player_statistics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
