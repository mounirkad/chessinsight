import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  STOCKFISH_PATH: z.string().default('./bin/stockfish.exe'),
  STOCKFISH_DEPTH: z.coerce.number().int().min(1).max(30).default(16),
});

export const env = EnvSchema.parse(process.env);
