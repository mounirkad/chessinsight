import { spawn, type ChildProcess } from 'node:child_process';
import { createInterface } from 'node:readline';
import { logger } from '../../lib/logger.js';

export interface EngineEval {
  cp: number | null;
  mateIn: number | null;
  bestMove: string;
  pv: string[];
  depth: number;
}

export interface AnalyzeOptions {
  depth?: number;
  multipv?: number;
  movetime?: number;
}

export class StockfishEngine {
  private proc: ChildProcess | null = null;
  private rl: ReturnType<typeof createInterface> | null = null;
  private waiters: Array<(line: string) => void> = [];
  private currentResolve: ((e: EngineEval) => void) | null = null;
  private currentLines: EngineEval[] = [];
  private currentBestMove: string | null = null;

  constructor(private readonly binaryPath: string) {}

  async start(): Promise<void> {
    if (this.proc) return;

    this.proc = spawn(this.binaryPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });

    this.proc.on('error', (err) => logger.error({ err }, 'Stockfish process error'));
    this.proc.on('exit', (code) => {
      logger.warn({ code }, 'Stockfish process exited');
      this.proc = null;
      this.rl = null;
    });

    if (!this.proc.stdout) throw new Error('No stdout from Stockfish');

    this.rl = createInterface({ input: this.proc.stdout });
    this.rl.on('line', (line) => this.onLine(line));

    await this.send('uci');
    await this.waitFor('uciok');
    await this.send('isready');
    await this.waitFor('readyok');
    await this.send('setoption name Threads value 1');
    await this.send('setoption name Hash value 64');
  }

  async stop(): Promise<void> {
    if (!this.proc) return;
    try {
      await this.send('quit');
    } catch {
      // ignore
    }
    this.proc.kill();
    this.proc = null;
    this.rl = null;
  }

  private onLine(line: string): void {
    if (line.startsWith('info') && line.includes(' score ')) {
      const parsed = this.parseInfo(line);
      if (parsed) {
        const idx = parsed.multipv - 1;
        const existing = this.currentLines[idx];
        if (!existing || parsed.depth >= existing.depth) {
          this.currentLines[idx] = parsed;
        }
      }
    }

    if (line.startsWith('bestmove')) {
      const parts = line.split(' ');
      this.currentBestMove = parts[1] ?? null;

      const best = this.currentLines[0];
      if (best && this.currentResolve) {
        const result: EngineEval = {
          cp: best.cp,
          mateIn: best.mateIn,
          bestMove: this.currentBestMove ?? best.bestMove,
          pv: best.pv,
          depth: best.depth,
        };
        this.currentResolve(result);
        this.currentResolve = null;
        this.currentLines = [];
        this.currentBestMove = null;
      }
    }

    const waiters = this.waiters;
    this.waiters = [];
    for (const w of waiters) w(line);
  }

  private parseInfo(line: string): (EngineEval & { multipv: number }) | null {
    const depth = Number(line.match(/\bdepth (\d+)/)?.[1] ?? '0');
    const multipv = Number(line.match(/\bmultipv (\d+)/)?.[1] ?? '1');
    const scoreMatch = line.match(/\bscore (cp|mate) (-?\d+)/);
    if (!scoreMatch) return null;

    const [, kind, valueStr] = scoreMatch;
    const value = Number(valueStr);

    const pvMatch = line.match(/\bpv (.+)$/);
    const pv = pvMatch ? pvMatch[1].trim().split(/\s+/) : [];

    const isMate = kind === 'mate';
    return {
      cp: isMate ? null : value,
      mateIn: isMate ? value : null,
      bestMove: pv[0] ?? '',
      pv,
      depth,
      multipv,
    };
  }

  private send(cmd: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.proc || !this.proc.stdin) {
        reject(new Error('Stockfish not started'));
        return;
      }
      this.proc.stdin.write(`${cmd}\n`, (err) => (err ? reject(err) : resolve()));
    });
  }

  private waitFor(token: string): Promise<void> {
    return new Promise((resolve) => {
      const check = (line: string) => {
        if (line === token) resolve();
        else this.waiters.push(check);
      };
      this.waiters.push(check);
    });
  }

  async analyze(fen: string, opts: AnalyzeOptions = {}): Promise<EngineEval> {
    const depth = opts.depth ?? 16;
    const multipv = opts.multipv ?? 1;
    const movetime = opts.movetime;

    await this.send('ucinewgame');
    await this.send(`setoption name MultiPV value ${multipv}`);
    await this.send(`position fen ${fen}`);

    return new Promise<EngineEval>((resolve, reject) => {
      this.currentResolve = resolve;
      this.currentLines = [];
      this.currentBestMove = null;

      const goCmd = movetime ? `go depth ${depth} movetime ${movetime}` : `go depth ${depth}`;
      this.send(goCmd).catch(reject);
    });
  }
}
