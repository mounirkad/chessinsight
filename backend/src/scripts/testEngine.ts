import 'dotenv/config';
import { StockfishEngine } from '../services/stockfish/StockfishEngine.js';

async function main() {
  const engine = new StockfishEngine(process.env.STOCKFISH_PATH ?? './bin/stockfish.exe');
  await engine.start();

  const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const evalStart = await engine.analyze(startFen, { depth: 12 });
  console.log('Position initiale:', evalStart);

  const e4Fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
  const evalE4 = await engine.analyze(e4Fen, { depth: 12 });
  console.log('Après 1. e4:', evalE4);

  await engine.stop();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
