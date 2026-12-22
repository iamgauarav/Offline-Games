import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buyPendingProperty,
  createTycoonGame,
  executeTrade,
  getPlayerNetWorth,
  getPropertyRent,
  repayTycoonLoan,
  rollTycoonDice,
  takeTycoonLoan,
  upgradePendingProperty,
} from './engine';

const seats = [
  { id: 'p1', name: 'Maya', avatarId: 'crown', color: 'emerald' as const, isAI: false, difficulty: 'medium' as const },
  { id: 'p2', name: 'Bot', avatarId: 'fox', color: 'cobalt' as const, isAI: true, difficulty: 'hard' as const },
];

test('buying and upgrading business increases net worth and rent accurately', () => {
  let g = createTycoonGame(seats, 'netWorth');
  g = rollTycoonDice(g, 1, 0); // land on Harbor Bistro (index 1, price 140, baseRent 32)
  assert.equal(g.phase, 'decision');
  g = buyPendingProperty(g);
  assert.equal(g.properties[1]?.ownerId, 'p1');
  assert.equal(g.players[0].cash, 1360);
  const baseRent = getPropertyRent(g, 1);
  assert.equal(baseRent, 32);

  // Move back to Harbor Bistro to upgrade
  g.activePlayerIndex = 0;
  g.phase = 'decision';
  g.pendingTileIndex = 1;
  g = upgradePendingProperty(g);
  assert.equal(g.properties[1]?.level, 1);
  assert.ok(getPropertyRent(g, 1) > baseRent);
  assert.equal(getPlayerNetWorth(g, 'p1'), 1500); // cash spent converts into asset value
});

test('bank loans increase cash and debt neutrally, repayment clears debt', () => {
  let g = createTycoonGame(seats);
  g = takeTycoonLoan(g, 'p1', 400);
  assert.equal(g.players[0].cash, 1900);
  assert.equal(g.players[0].loan, 400);
  assert.equal(getPlayerNetWorth(g, 'p1'), 1500);
  g = repayTycoonLoan(g, 'p1', 400);
  assert.equal(g.players[0].loan, 0);
  assert.equal(g.players[0].cash, 1500);
});

test('AI trade evaluation rejects lowball and accepts generous offer', () => {
  let g = createTycoonGame(seats);
  g.properties[1] = { tileIndex: 1, ownerId: 'p2', level: 0 }; // price 140, hard AI threshold ~175
  const low = executeTrade(g, { fromPlayerId: 'p1', toPlayerId: 'p2', tileIndex: 1, cashOffer: 100 });
  assert.equal(low.accepted, false);
  const high = executeTrade(g, { fromPlayerId: 'p1', toPlayerId: 'p2', tileIndex: 1, cashOffer: 200 });
  assert.equal(high.accepted, true);
  assert.equal(high.state.properties[1]?.ownerId, 'p1');
});
