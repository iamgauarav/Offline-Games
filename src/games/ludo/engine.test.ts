import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLudoMove,
  applyLudoRoll,
  chooseLudoAIMove,
  createLudoGame,
  FINISH_PROGRESS,
  getGlobalTrackIndex,
  getValidTokenIndices,
  MAIN_TRACK,
  SAFE_TRACK_INDICES,
} from './engine';

const seats2 = [
  { id: 'p1', name: 'Ava', avatarId: 'crown', color: 'crimson' as const, isAI: false, difficulty: 'medium' as const },
  { id: 'p2', name: 'Bot', avatarId: 'fox', color: 'amber' as const, isAI: true, difficulty: 'hard' as const },
];

test('main track has exactly 52 unique cells', () => {
  assert.equal(MAIN_TRACK.length, 52);
  const seen = new Set(MAIN_TRACK.map((c) => `${c.r},${c.c}`));
  assert.equal(seen.size, 52);
});

test('tokens in yard require a 6 to exit', () => {
  const g = createLudoGame(seats2);
  assert.deepEqual(getValidTokenIndices(g.players[0], 3), []);
  assert.deepEqual(getValidTokenIndices(g.players[0], 6), [0, 1, 2, 3]);
});

test('rolling a 6 allows bringing a token onto board and grants bonus roll', () => {
  let g = createLudoGame(seats2);
  g = applyLudoRoll(g, 6);
  assert.equal(g.phase, 'move');
  const out = applyLudoMove(g, 0);
  assert.equal(out.state.players[0].tokens[0], 0);
  assert.equal(out.bonusTurn, true);
  assert.equal(out.state.activePlayerIndex, 0);
  assert.equal(out.state.phase, 'roll');
});

test('capturing opponent on non-safe square sends them to yard and grants bonus roll', () => {
  let g = createLudoGame(seats2);
  g.players[0].tokens[0] = 2; // crimson global 2
  g.players[1].tokens[0] = 30; // amber global (26 + 30) % 52 = 4
  assert.equal(SAFE_TRACK_INDICES.has(4), false);
  assert.equal(getGlobalTrackIndex('amber', 30), 4);
  g = applyLudoRoll(g, 2);
  const out = applyLudoMove(g, 0);
  assert.equal(out.captured, true);
  assert.equal(out.state.players[1].tokens[0], -1);
  assert.equal(out.state.players[0].captures, 1);
  assert.equal(out.bonusTurn, true);
});

test('exact roll required to reach finish', () => {
  let g = createLudoGame(seats2);
  g.players[0].tokens = [54, FINISH_PROGRESS, FINISH_PROGRESS, FINISH_PROGRESS];
  assert.deepEqual(getValidTokenIndices(g.players[0], 3), []);
  assert.deepEqual(getValidTokenIndices(g.players[0], 2), [0]);
  g = applyLudoRoll(g, 2);
  const out = applyLudoMove(g, 0);
  assert.equal(out.playerWon, true);
  assert.equal(out.state.phase, 'finished');
  assert.equal(out.state.rankings[0], 'p1');
});

test('three consecutive sixes forfeits turn', () => {
  let g = createLudoGame(seats2);
  g.consecutiveSixes = 2;
  g = applyLudoRoll(g, 6);
  assert.equal(g.activePlayerIndex, 1);
  assert.equal(g.consecutiveSixes, 0);
});

test('hard AI prefers capturing move over ordinary advance', () => {
  const g = createLudoGame(seats2);
  g.activePlayerIndex = 1;
  g.players[1].tokens = [2, 10, -1, -1]; // amber token 0 at global 28, roll 3 -> 31
  g.players[0].tokens = [31, -1, -1, -1]; // crimson at global 31 (unsafe!)
  const choice = chooseLudoAIMove(g, 3, 'hard');
  assert.equal(choice, 0);
});
