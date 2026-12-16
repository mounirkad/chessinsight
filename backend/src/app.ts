import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { gamesRouter } from './routes/games.js';
import { analysisRouter } from './routes/analysis.js';
import { reviewRouter } from './routes/review.js';
import { errorHandler } from './middleware/error.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(pinoHttp({ logger }));

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api', gamesRouter);
  app.use('/api', analysisRouter);
  app.use('/api', reviewRouter);

  app.use(errorHandler);

  return app;
}
