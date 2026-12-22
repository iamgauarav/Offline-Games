import type { BlockPuzzleMode } from '../../core/types';

export const GRID_SIZE = 8;

export interface BlockPiece {
  id: string;
  name: string;
  color: string;
  cells: [number, number][]; // [dr, dc]
}

export const PIECE_TEMPLATES: Omit<BlockPiece, 'id'>[] = [
  { name: 'Dot', color: '#F59E0B', cells: [[0, 0]] },
  { name: 'Domino H', color: '#2563EB', cells: [[0, 0], [0, 1]] },
  { name: 'Domino V', color: '#2563EB', cells: [[0, 0], [1, 0]] },
  { name: 'Bar 3H', color: '#059669', cells: [[0, 0], [0, 1], [0, 2]] },
  { name: 'Bar 3V', color: '#059669', cells: [[0, 0], [1, 0], [2, 0]] },
  { name: 'Bar 4H', color: '#0EA5E9', cells: [[0, 0], [0, 1], [0, 2], [0, 3]] },
  { name: 'Bar 4V', color: '#0EA5E9', cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { name: 'Bar 5H', color: '#8B5CF6', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]] },
  { name: 'Square 2', color: '#E11D48', cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { name: 'Square 3', color: '#D97706', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]] },
  { name: 'Corner S', color: '#EC4899', cells: [[0, 0], [1, 0], [1, 1]] },
  { name: 'Corner SW', color: '#EC4899', cells: [[0, 1], [1, 0], [1, 1]] },
  { name: 'Corner NE', color: '#14B8A6', cells: [[0, 0], [0, 1], [1, 0]] },
  { name: 'L-Shape', color: '#F97316', cells: [[0, 0], [1, 0], [2, 0], [2, 1]] },
  { name: 'J-Shape', color: '#6366F1', cells: [[0, 1], [1, 1], [2, 0], [2, 1]] },
  { name: 'T-Shape', color: '#0D9488', cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
  { name: 'Z-Shape', color: '#EF4444', cells: [[0, 0], [0, 1], [1, 1], [1, 2]] },
  { name: 'S-Shape', color: '#10B981', cells: [[0, 1], [0, 2], [1, 0], [1, 1]] },
  { name: 'Plus', color: '#F59E0B', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]] },
];

export type PuzzleGrid = (string | null)[][];

export interface BlockPuzzleState {
  mode: BlockPuzzleMode;
  grid: PuzzleGrid;
  tray: (BlockPiece | null)[];
  score: number;
  combo: number;
  linesCleared: number;
  timeRemaining: number; // seconds, used in timed mode
  level: number;
  seed: number;
  gameOver: boolean;
  // Local versus mode
  versusPlayerNames: [string, string];
  versusActivePlayer: 0 | 1;
  versusScores: [number, number];
  versusPhase: 'playing' | 'handoff' | 'finished';
}

export interface PlaceOutcome {
  valid: boolean;
  state: BlockPuzzleState;
  clearedRows: number[];
  clearedCols: number[];
  pointsGained: number;
  comboTriggered: boolean;
}

export function createEmptyGrid(): PuzzleGrid {
  return Array.from({ length: GRID_SIZE }, () => Array<string | null>(GRID_SIZE).fill(null));
}

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function randomFromSeed(seed: number): { value: number; seed: number } {
  const s = nextSeed(seed);
  return { value: s / 0xffffffff, seed: s };
}

export function dailySeedFromDate(date = new Date()): number {
  const num = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  return (num * 2654435761) >>> 0;
}

export function drawTray(seed: number, difficultyLevel = 1): { tray: BlockPiece[]; seed: number } {
  let s = seed;
  const maxIdx = difficultyLevel >= 3 ? PIECE_TEMPLATES.length : Math.min(PIECE_TEMPLATES.length, 15 + difficultyLevel);
  const tray: BlockPiece[] = [];
  for (let i = 0; i < 3; i++) {
    const r = randomFromSeed(s);
    s = r.seed;
    const tpl = PIECE_TEMPLATES[Math.floor(r.value * maxIdx)];
    tray.push({
      ...tpl,
      id: `pc_${s}_${i}`,
      cells: tpl.cells.map(([dr, dc]) => [dr, dc] as [number, number]),
    });
  }
  return { tray, seed: s };
}

export function canPlacePiece(grid: PuzzleGrid, piece: BlockPiece, row: number, col: number): boolean {
  for (const [dr, dc] of piece.cells) {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return false;
    if (grid[r][c] !== null) return false;
  }
  return true;
}

export function hasAnyValidMove(grid: PuzzleGrid, tray: (BlockPiece | null)[]): boolean {
  for (const piece of tray) {
    if (!piece) continue;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (canPlacePiece(grid, piece, r, c)) return true;
      }
    }
  }
  return false;
}

export function createBlockPuzzleGame(
  mode: BlockPuzzleMode,
  versusNames: [string, string] = ['Player 1', 'Player 2'],
  initialSeed?: number,
): BlockPuzzleState {
  const baseSeed =
    initialSeed ?? (mode === 'daily' ? dailySeedFromDate() : Math.floor(Math.random() * 0x7fffffff));
  const { tray, seed } = drawTray(baseSeed, 1);

  return {
    mode,
    grid: createEmptyGrid(),
    tray,
    score: 0,
    combo: 0,
    linesCleared: 0,
    timeRemaining: mode === 'timed' ? 120 : 0,
    level: 1,
    seed,
    gameOver: false,
    versusPlayerNames: versusNames,
    versusActivePlayer: 0,
    versusScores: [0, 0],
    versusPhase: 'playing',
  };
}

export function placeBlockPiece(
  state: BlockPuzzleState,
  trayIndex: number,
  row: number,
  col: number,
): PlaceOutcome {
  const piece = state.tray[trayIndex];
  if (!piece || state.gameOver || !canPlacePiece(state.grid, piece, row, col)) {
    return {
      valid: false,
      state,
      clearedRows: [],
      clearedCols: [],
      pointsGained: 0,
      comboTriggered: false,
    };
  }

  const grid = state.grid.map((r) => [...r]);
  for (const [dr, dc] of piece.cells) {
    grid[row + dr][col + dc] = piece.color;
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    if (grid[r].every((cell) => cell !== null)) clearedRows.push(r);
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (grid[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) clearedCols.push(c);
  }

  for (const r of clearedRows) {
    for (let c = 0; c < GRID_SIZE; c++) grid[r][c] = null;
  }
  for (const c of clearedCols) {
    for (let r = 0; r < GRID_SIZE; r++) grid[r][c] = null;
  }

  const totalLines = clearedRows.length + clearedCols.length;
  const combo = totalLines > 0 ? state.combo + 1 : 0;
  const placePoints = piece.cells.length * 10;
  const clearPoints = totalLines > 0 ? totalLines * 100 + (totalLines - 1) * 50 : 0;
  const comboMultiplier = totalLines > 0 ? Math.min(4, combo) : 1;
  const pointsGained = placePoints + clearPoints * comboMultiplier;

  const score = state.score + pointsGained;
  const linesCleared = state.linesCleared + totalLines;
  const level = 1 + Math.floor(linesCleared / 6);

  let nextTray: (BlockPiece | null)[] = state.tray.map((p, i) => (i === trayIndex ? null : p));
  let seed = state.seed;
  if (nextTray.every((p) => p === null)) {
    const drawn = drawTray(seed, level);
    nextTray = drawn.tray;
    seed = drawn.seed;
  }

  const noMoves = !hasAnyValidMove(grid, nextTray);
  const versusScores: [number, number] = [...state.versusScores] as [number, number];
  let versusPhase = state.versusPhase;
  let gameOver = noMoves;

  if (state.mode === 'versus') {
    versusScores[state.versusActivePlayer] = score;
    if (noMoves) {
      if (state.versusActivePlayer === 0) {
        versusPhase = 'handoff';
        gameOver = false;
      } else {
        versusPhase = 'finished';
        gameOver = true;
      }
    }
  }

  return {
    valid: true,
    state: {
      ...state,
      grid,
      tray: nextTray,
      score,
      combo,
      linesCleared,
      level,
      seed,
      gameOver,
      versusScores,
      versusPhase,
    },
    clearedRows,
    clearedCols,
    pointsGained,
    comboTriggered: totalLines > 0 && combo >= 2,
  };
}

export function startVersusPlayerTwo(state: BlockPuzzleState): BlockPuzzleState {
  const { tray, seed } = drawTray(state.seed + 77, 1);
  return {
    ...state,
    grid: createEmptyGrid(),
    tray,
    score: 0,
    combo: 0,
    linesCleared: 0,
    level: 1,
    seed,
    gameOver: false,
    versusActivePlayer: 1,
    versusPhase: 'playing',
  };
}

export function getPieceBounds(piece: BlockPiece): { rows: number; cols: number } {
  let maxR = 0;
  let maxC = 0;
  for (const [dr, dc] of piece.cells) {
    if (dr > maxR) maxR = dr;
    if (dc > maxC) maxC = dc;
  }
  return { rows: maxR + 1, cols: maxC + 1 };
}
