export interface OpeningEntry {
  eco: string;
  name: string;
  /** SAN moves sequence, e.g. ['e4','e5','Nf3','Nc6','Bb5'] */
  moves: string[];
}

/**
 * Subset of the ECO opening book used for opening detection.
 * Detection picks the longest entry whose `moves` is a prefix of the played moves.
 */
export const OPENINGS: OpeningEntry[] = [
  // ---- 1. e4 ----
  { eco: 'B00', name: 'King\'s Pawn Opening', moves: ['e4'] },
  { eco: 'B01', name: 'Scandinavian Defense', moves: ['e4', 'd5'] },
  { eco: 'B02', name: 'Scandinavian Defense', moves: ['e4', 'd5', 'exd5'] },
  { eco: 'B07', name: 'Pirc Defense', moves: ['e4', 'd6'] },
  { eco: 'B08', name: 'Pirc Defense, Classical', moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3'] },
  { eco: 'B20', name: 'Sicilian Defense', moves: ['e4', 'c5'] },
  { eco: 'B21', name: 'Sicilian Defense, Smith-Morra Gambit', moves: ['e4', 'c5', 'd4'] },
  { eco: 'B22', name: 'Sicilian Defense, Alapin', moves: ['e4', 'c5', 'c3'] },
  { eco: 'B27', name: 'Sicilian Defense, Modern', moves: ['e4', 'c5', 'Nf3'] },
  { eco: 'B50', name: 'Sicilian Defense, Classical', moves: ['e4', 'c5', 'Nf3', 'd6'] },
  { eco: 'C00', name: 'French Defense', moves: ['e4', 'e6'] },
  { eco: 'C01', name: 'French Defense, Exchange', moves: ['e4', 'e6', 'd4', 'd5', 'exd5'] },
  { eco: 'C02', name: 'French Defense, Advance', moves: ['e4', 'e6', 'd4', 'd5', 'e5'] },
  { eco: 'C20', name: 'King\'s Pawn Game', moves: ['e4', 'e5'] },
  { eco: 'C21', name: 'King\'s Pawn Game, Center', moves: ['e4', 'e5', 'd4'] },
  { eco: 'C25', name: 'Vienna Game', moves: ['e4', 'e5', 'Nc3'] },
  { eco: 'C40', name: 'King\'s Knight Opening', moves: ['e4', 'e5', 'Nf3'] },
  { eco: 'C41', name: 'Philidor Defense', moves: ['e4', 'e5', 'Nf3', 'd6'] },
  { eco: 'C42', name: 'Petrov Defense', moves: ['e4', 'e5', 'Nf3', 'Nf6'] },
  { eco: 'C44', name: 'King\'s Pawn Game', moves: ['e4', 'e5', 'Nf3', 'Nc6'] },
  { eco: 'C45', name: 'Scotch Game', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'] },
  { eco: 'C50', name: 'Italian Game', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'] },
  { eco: 'C51', name: 'Evans Gambit', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4'] },
  { eco: 'C55', name: 'Two Knights Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'] },
  { eco: 'C60', name: 'Ruy Lopez', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'] },
  { eco: 'C65', name: 'Ruy Lopez, Berlin Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6'] },
  { eco: 'C68', name: 'Ruy Lopez, Exchange', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6'] },
  { eco: 'C70', name: 'Ruy Lopez, Morphy Defense', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'] },
  { eco: 'C84', name: 'Ruy Lopez, Closed', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7'] },

  // ---- 1. d4 ----
  { eco: 'A00', name: 'Uncommon Opening', moves: ['d4'] },
  { eco: 'A40', name: 'Queen\'s Pawn Opening', moves: ['d4', 'e6'] },
  { eco: 'A45', name: 'Queen\'s Pawn Opening', moves: ['d4', 'Nf6'] },
  { eco: 'A46', name: 'Queen\'s Pawn Opening, Torre Attack', moves: ['d4', 'Nf6', 'Nf3'] },
  { eco: 'A50', name: 'Queen\'s Pawn Opening, Indian', moves: ['d4', 'Nf6', 'c4'] },
  { eco: 'A80', name: 'Dutch Defense', moves: ['d4', 'f5'] },
  { eco: 'D00', name: 'Queen\'s Pawn Game', moves: ['d4', 'd5'] },
  { eco: 'D02', name: 'Queen\'s Pawn Opening, London System', moves: ['d4', 'd5', 'Nf3'] },
  { eco: 'D06', name: 'Queen\'s Gambit', moves: ['d4', 'd5', 'c4'] },
  { eco: 'D10', name: 'Slav Defense', moves: ['d4', 'd5', 'c4', 'c6'] },
  { eco: 'D20', name: 'Queen\'s Gambit Accepted', moves: ['d4', 'd5', 'c4', 'dxc4'] },
  { eco: 'D30', name: 'Queen\'s Gambit Declined', moves: ['d4', 'd5', 'c4', 'e6'] },
  { eco: 'D31', name: 'Queen\'s Gambit Declined, Semi-Slav', moves: ['d4', 'd5', 'c4', 'e6', 'Nc3'] },
  { eco: 'D35', name: 'Queen\'s Gambit Declined, Exchange', moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'cxd5'] },
  { eco: 'D70', name: 'Neo-Grünfeld Defense', moves: ['d4', 'Nf6', 'c4', 'g6', 'g3'] },
  { eco: 'D85', name: 'Grünfeld Defense, Exchange', moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5'] },
  { eco: 'E00', name: 'Indian Game', moves: ['d4', 'Nf6', 'c4', 'e6'] },
  { eco: 'E20', name: 'Nimzo-Indian Defense', moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'] },
  { eco: 'E60', name: 'King\'s Indian Defense', moves: ['d4', 'Nf6', 'c4', 'g6'] },
  { eco: 'E90', name: 'King\'s Indian Defense, Normal', moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3'] },

  // ---- 1. c4 ----
  { eco: 'A10', name: 'English Opening', moves: ['c4'] },
  { eco: 'A15', name: 'English Opening, Anglo-Indian', moves: ['c4', 'Nf6'] },
  { eco: 'A20', name: 'English Opening, King\'s English', moves: ['c4', 'e5'] },
  { eco: 'A25', name: 'English Opening, Sicilian Reversed', moves: ['c4', 'e5', 'Nc3'] },
  { eco: 'A30', name: 'English Opening, Symmetrical', moves: ['c4', 'c5'] },

  // ---- 1. Nf3 ----
  { eco: 'A04', name: 'Réti Opening', moves: ['Nf3'] },
  { eco: 'A05', name: 'Réti Opening', moves: ['Nf3', 'Nf6'] },
  { eco: 'A09', name: 'Réti Opening', moves: ['Nf3', 'd5', 'c4'] },
];

export function normalizeSan(san: string): string {
  return san.replace(/[+#!?]+$/g, '');
}
