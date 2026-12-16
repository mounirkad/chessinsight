import { z } from 'zod';

export const ImportGameSchema = z.object({
  pgn: z.string().min(1, 'The PGN is empty.').max(200_000, 'PGN too large.'),
  source: z.enum(['paste', 'upload', 'url']).default('paste'),
  sourceUrl: z.string().url().optional().nullable(),
});

export type ImportGameBody = z.infer<typeof ImportGameSchema>;
