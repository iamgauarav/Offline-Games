import test from 'node:test';
import assert from 'node:assert/strict';
import { applySnakeRoll, createSnakeLadderGame, SNAKE_BOARD_LAYOUTS, squareToGrid } from './engine';

const seats = [
  { id: 'p1', name: 'Sam', avatarId: 'crown', color: 'emerald' as const, isAI: false, difficulty: 'easy' as const },
  { id: 'p2', name: 'Bot', avatarId: 'fox', color: 'crimson' as const, isAI: true, difficulty: 'medium' as const },
];

test('boustrophedon coordinates map 1, 10, 11, 100 accurately', () => {
  assert.deepEqual(squareToGrid(1), { r: 9, c: 0 });
  assert.deepEqual(squareToGrid(10), { r: 9, c: 9 });
  assert.deepEqual(squareToGrid(11), { r: 8, c: 9 });
  assert.deepEqual(squareToGrid(100), { r: 0, c: 0 });
});

test('all snakes go downward and ladders go upward inside 1..100', () => {
  for (const layout of Object.values(SNAKE_BOARD_LAYOUTS)) {
    for (const [h, t] of Object.entries(layout.snakes)) {
      assert.ok(Number(h) > t && Number(h) < 100 && t >= 1);
    }
    for (const [b, top] of Object.entries(layout.ladders)) {
      assert.ok(Number(b) < top && Number(b) >= 1 && top <= 99);
    }
  }
});

test('ladder climbs player upward', () => {
  const g = createSnakeLadderGame(seats, 'jungle');
  const out = applySnakeRoll(g, 4); // 0 + 4 = 4 -> ladder to 14
  assert.equal(out.jumpType, 'ladder');
  assert.equal(out.finalPos, 14);
  assert.equal(out.state.players[0].laddersClimbed, 1);
});

test('snake slides player downward', () => {
  const g = createSnakeLadderGame(seats, 'jungle');
  g.players[0].position = 13;
  const out = applySnakeRoll(g, 3); // 16 -> snake to 6
  assert.equal(out.jumpType, 'snake');
  assert.equal(out.finalPos, 6);
  assert.equal(out.state.players[0].snakesHit, 1);
});

test('exact 100 required to win; overshoot keeps position', () => {
  const g = createSnakeLadderGame(seats, 'jungle');
  g.players[0].position = 97;
  const over = applySnakeRoll(g, 5);
  assert.equal(over.overshot, true);
  assert.equal(over.state.players[0].position, 97);

  const g2 = createSnakeLadderGame(seats, 'jungle');
  g2.players[0].position = 97;
  const win = applySnakeRoll(g2, 3);
  assert.equal(win.winner, true);
  assert.equal(win.state.phase, 'finished');
  assert.equal(win.state.rankings[0], 'p1');
});
