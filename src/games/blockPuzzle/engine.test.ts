import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPlacePiece,
  createBlockPuzzleGame,
  createEmptyGrid,
  GRID_SIZE,
  hasAnyValidMove,
  placeBlockPiece,
} from './engine';

test('clearing a full row grants line points and combo multiplier', () => {
  const g = createBlockPuzzleGame('classic', undefined, 12345);
  // Fill row 0 except col 7
  for (let c = 0; c < GRID_SIZE - 1; c++) {
    g.grid[0][c] = '#2563EB';
  }
  g.tray = [{ id: 'dot', name: 'Dot', color: '#F59E0B', cells: [[0, 0]] }, null, null];
  const res = placeBlockPiece(g, 0, 0, 7);
  assert.equal(res.valid, true);
  assert.deepEqual(res.clearedRows, [0]);
  assert.equal(res.state.grid[0].every((x) => x === null), true);
  assert.equal(res.pointsGained, 110); // 10 place + 100 row clear * 1
  assert.equal(res.state.combo, 1);
});

test('simultaneous row and column clear scores extra bonus', () => {
  const g = createBlockPuzzleGame('classic', undefined, 42);
  for (let i = 0; i < GRID_SIZE; i++) {
    if (i !== 3) {
      g.grid[3][i] = '#059669';
      g.grid[i][3] = '#059669';
    }
  }
  g.tray = [{ id: 'dot', name: 'Dot', color: '#E11D48', cells: [[0, 0]] }, null, null];
  const res = placeBlockPiece(g, 0, 3, 3);
  assert.deepEqual(res.clearedRows, [3]);
  assert.deepEqual(res.clearedCols, [3]);
  assert.equal(res.pointsGained, 10 + (2 * 100 + 50)); // 260
});

test('game over detects when no piece fits anywhere', () => {
  const grid = createEmptyGrid();
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      grid[r][c] = '#334155';
    }
  }
  grid[0][0] = null; // only 1x1 gap left
  const domino = { id: 'd', name: 'Domino H', color: '#2563EB', cells: [[0, 0], [0, 1]] as [number, number][] };
  assert.equal(canPlacePiece(grid, domino, 0, 0), false);
  assert.equal(hasAnyValidMove(grid, [domino]), false);
});

test('daily challenge produces deterministic identical initial trays for same seed', () => {
  const a = createBlockPuzzleGame('daily', undefined, 999);
  const b = createBlockPuzzleGame('daily', undefined, 999);
  assert.equal(a.tray[0]?.name, b.tray[0]?.name);
  assert.equal(a.tray[1]?.name, b.tray[1]?.name);
  assert.equal(a.tray[2]?.name, b.tray[2]?.name);
});
