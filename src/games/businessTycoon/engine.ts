import type { Difficulty, PlayerColorId, PlayerSeatConfig, TycoonVictoryMode } from '../../core/types';

export type BusinessCategory =
  | 'restaurant'
  | 'supermarket'
  | 'hotel'
  | 'mall'
  | 'factory'
  | 'tech'
  | 'entertainment';

export type TileKind = 'start' | 'business' | 'market' | 'tax' | 'bonus' | 'chamber';

export interface TycoonTile {
  index: number;
  name: string;
  kind: TileKind;
  category?: BusinessCategory;
  price?: number;
  baseRent?: number;
  upgradeCost?: number;
  color: string;
}

export const CATEGORY_LABELS: Record<BusinessCategory, string> = {
  restaurant: 'Restaurant',
  supermarket: 'Supermarket',
  hotel: 'Hotel',
  mall: 'Shopping Centre',
  factory: 'Factory',
  tech: 'Tech Company',
  entertainment: 'Entertainment',
};

export const TYCOON_BOARD: TycoonTile[] = [
  { index: 0, name: 'HQ Start', kind: 'start', color: '#059669' },
  { index: 1, name: 'Harbor Bistro', kind: 'business', category: 'restaurant', price: 140, baseRent: 32, upgradeCost: 90, color: '#EA580C' },
  { index: 2, name: 'Corner Mart', kind: 'business', category: 'supermarket', price: 160, baseRent: 38, upgradeCost: 100, color: '#16A34A' },
  { index: 3, name: 'Market Pulse', kind: 'market', color: '#6366F1' },
  { index: 4, name: 'Saffron Grill', kind: 'business', category: 'restaurant', price: 180, baseRent: 44, upgradeCost: 110, color: '#EA580C' },
  { index: 5, name: 'City Tax', kind: 'tax', color: '#DC2626' },
  { index: 6, name: 'Boardwalk Inn', kind: 'business', category: 'hotel', price: 240, baseRent: 60, upgradeCost: 150, color: '#2563EB' },
  { index: 7, name: 'Metro Grocer', kind: 'business', category: 'supermarket', price: 200, baseRent: 48, upgradeCost: 120, color: '#16A34A' },
  { index: 8, name: 'Arcadia Mall', kind: 'business', category: 'mall', price: 280, baseRent: 70, upgradeCost: 170, color: '#9333EA' },
  { index: 9, name: 'Investor Grant', kind: 'bonus', color: '#0D9488' },
  { index: 10, name: 'Ironworks Co', kind: 'business', category: 'factory', price: 260, baseRent: 64, upgradeCost: 155, color: '#475569' },
  { index: 11, name: 'Star Cinema', kind: 'business', category: 'entertainment', price: 250, baseRent: 62, upgradeCost: 150, color: '#E11D48' },
  { index: 12, name: 'Trade Summit', kind: 'chamber', color: '#D97706' },
  { index: 13, name: 'ByteForge Lab', kind: 'business', category: 'tech', price: 320, baseRent: 82, upgradeCost: 190, color: '#0284C7' },
  { index: 14, name: 'Grand Plaza', kind: 'business', category: 'mall', price: 310, baseRent: 78, upgradeCost: 185, color: '#9333EA' },
  { index: 15, name: 'Market Pulse', kind: 'market', color: '#6366F1' },
  { index: 16, name: 'Apex Foundry', kind: 'business', category: 'factory', price: 290, baseRent: 72, upgradeCost: 175, color: '#475569' },
  { index: 17, name: 'Crown Hotel', kind: 'business', category: 'hotel', price: 350, baseRent: 90, upgradeCost: 210, color: '#2563EB' },
  { index: 18, name: 'Summit Arena', kind: 'business', category: 'entertainment', price: 340, baseRent: 86, upgradeCost: 200, color: '#E11D48' },
  { index: 19, name: 'Corporate Tax', kind: 'tax', color: '#DC2626' },
  { index: 20, name: 'CloudCore AI', kind: 'business', category: 'tech', price: 420, baseRent: 112, upgradeCost: 240, color: '#0284C7' },
  { index: 21, name: 'Market Pulse', kind: 'market', color: '#6366F1' },
  { index: 22, name: 'Skyline Hotel', kind: 'business', category: 'hotel', price: 400, baseRent: 105, upgradeCost: 230, color: '#2563EB' },
  { index: 23, name: 'Apex Tower', kind: 'business', category: 'mall', price: 440, baseRent: 120, upgradeCost: 250, color: '#9333EA' },
];

export const MARKET_EVENTS = [
  { text: 'Tourism Boom! Collect $160 dividend.', delta: 160 },
  { text: 'Supply Chain Delay. Pay $110 logistics fee.', delta: -110 },
  { text: 'Tech Patent Royalties! Collect $200.', delta: 200 },
  { text: 'Quarterly Audit Expense. Pay $120.', delta: -120 },
  { text: 'Local Festival Rush! Collect $140.', delta: 140 },
  { text: 'Equipment Maintenance. Pay $95.', delta: -95 },
];

export const UPGRADE_LABELS = ['Booth', 'Shop', 'Tower', 'Flagship HQ'];

export interface OwnedProperty {
  tileIndex: number;
  ownerId: string;
  level: number; // 0 = base, 1 = shop, 2 = tower, 3 = flagship
}

export interface TycoonPlayerState {
  id: string;
  name: string;
  avatarId: string;
  color: PlayerColorId;
  isAI: boolean;
  difficulty: Difficulty;
  position: number;
  cash: number;
  loan: number; // amount owed to bank
  incomeEarned: number;
  expensesPaid: number;
  bankrupt: boolean;
}

export interface TycoonLogItem {
  id: number;
  text: string;
  delta?: number;
  playerId?: string;
}

export interface TradeOffer {
  fromPlayerId: string;
  toPlayerId: string;
  tileIndex: number;
  cashOffer: number;
}

export interface TycoonState {
  victoryMode: TycoonVictoryMode;
  targetNetWorth: number;
  maxRounds: number;
  round: number;
  players: TycoonPlayerState[];
  properties: Record<number, OwnedProperty>;
  activePlayerIndex: number;
  diceValues: [number, number] | null;
  phase: 'roll' | 'decision' | 'finished';
  pendingTileIndex: number | null;
  logs: TycoonLogItem[];
  logSeq: number;
  lastEvent: string;
  winnerId: string | null;
}

export function createTycoonGame(
  seats: PlayerSeatConfig[],
  victoryMode: TycoonVictoryMode = 'netWorth',
  maxRounds = 14,
  targetNetWorth = 3200,
): TycoonState {
  const players: TycoonPlayerState[] = seats.map((s) => ({
    id: s.id,
    name: s.name,
    avatarId: s.avatarId,
    color: s.color,
    isAI: s.isAI,
    difficulty: s.difficulty,
    position: 0,
    cash: 1500,
    loan: 0,
    incomeEarned: 0,
    expensesPaid: 0,
    bankrupt: false,
  }));

  return {
    victoryMode,
    targetNetWorth,
    maxRounds,
    round: 1,
    players,
    properties: {},
    activePlayerIndex: 0,
    diceValues: null,
    phase: 'roll',
    pendingTileIndex: null,
    logs: [{ id: 1, text: `Match started! Each player receives $1,500 capital.` }],
    logSeq: 2,
    lastEvent: `${players[0].name} starts with $1,500.`,
    winnerId: null,
  };
}

export function getPlayerNetWorth(state: TycoonState, playerId: string): number {
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p) return 0;
  let assetVal = 0;
  for (const prop of Object.values(state.properties)) {
    if (prop.ownerId === playerId) {
      const tile = TYCOON_BOARD[prop.tileIndex];
      assetVal += (tile.price ?? 0) + prop.level * (tile.upgradeCost ?? 0);
    }
  }
  return p.cash + assetVal - p.loan;
}

export function getPropertyRent(state: TycoonState, tileIndex: number): number {
  const prop = state.properties[tileIndex];
  const tile = TYCOON_BOARD[tileIndex];
  if (!prop || !tile.baseRent || !tile.category) return 0;
  const sameCategoryTiles = TYCOON_BOARD.filter((t) => t.category === tile.category);
  const ownsAll = sameCategoryTiles.every((t) => state.properties[t.index]?.ownerId === prop.ownerId);
  const levelMultiplier = [1, 1.85, 2.9, 4.4][prop.level] ?? 1;
  return Math.round(tile.baseRent * levelMultiplier * (ownsAll ? 1.5 : 1));
}

function appendLog(state: TycoonState, text: string, delta?: number, playerId?: string): TycoonState {
  const item: TycoonLogItem = { id: state.logSeq, text, delta, playerId };
  return {
    ...state,
    logSeq: state.logSeq + 1,
    logs: [item, ...state.logs].slice(0, 18),
    lastEvent: text,
  };
}

export function checkTycoonVictory(state: TycoonState): TycoonState {
  const alive = state.players.filter((p) => !p.bankrupt);
  if (alive.length <= 1) {
    return {
      ...state,
      phase: 'finished',
      winnerId: alive[0]?.id ?? state.players[0].id,
      lastEvent: `${alive[0]?.name ?? 'Winner'} is the last tycoon standing!`,
    };
  }
  if (state.victoryMode === 'netWorth') {
    const winner = alive.find((p) => getPlayerNetWorth(state, p.id) >= state.targetNetWorth);
    if (winner) {
      return {
        ...state,
        phase: 'finished',
        winnerId: winner.id,
        lastEvent: `${winner.name} reached $${getPlayerNetWorth(state, winner.id).toLocaleString()} net worth!`,
      };
    }
  }
  if (state.victoryMode === 'rounds' && state.round > state.maxRounds) {
    const sorted = [...alive].sort(
      (a, b) => getPlayerNetWorth(state, b.id) - getPlayerNetWorth(state, a.id),
    );
    return {
      ...state,
      phase: 'finished',
      winnerId: sorted[0].id,
      lastEvent: `${sorted[0].name} wins after ${state.maxRounds} rounds!`,
    };
  }
  return state;
}

function advanceTycoonTurn(state: TycoonState): TycoonState {
  let nextIdx = state.activePlayerIndex;
  let round = state.round;
  const n = state.players.length;
  for (let i = 1; i <= n; i++) {
    const cand = (state.activePlayerIndex + i) % n;
    if (cand <= nextIdx) round += 1;
    nextIdx = cand;
    if (!state.players[cand].bankrupt) break;
  }
  // Apply small 4% loan interest every new round wrap for active debtor
  const players = state.players.map((p, idx) => {
    if (idx === nextIdx && p.loan > 0) {
      const interest = Math.round(p.loan * 0.05);
      return { ...p, cash: p.cash - interest, expensesPaid: p.expensesPaid + interest };
    }
    return p;
  });

  const next = checkTycoonVictory({
    ...state,
    players,
    round,
    activePlayerIndex: nextIdx,
    phase: 'roll',
    pendingTileIndex: null,
  });
  return next;
}

export function rollTycoonDice(
  state: TycoonState,
  die1: number,
  die2: number,
  marketIndex?: number,
): TycoonState {
  if (state.phase !== 'roll') return state;
  const players = state.players.map((p) => ({ ...p }));
  const active = players[state.activePlayerIndex];
  const sum = die1 + die2;
  const prevPos = active.position;
  const newPos = (prevPos + sum) % TYCOON_BOARD.length;
  const passedStart = prevPos + sum >= TYCOON_BOARD.length;

  active.position = newPos;
  let next: TycoonState = { ...state, players, diceValues: [die1, die2] };

  if (passedStart) {
    active.cash += 250;
    active.incomeEarned += 250;
    next = appendLog(next, `${active.name} passed HQ Start (+$250 salary).`, 250, active.id);
  }

  const tile = TYCOON_BOARD[newPos];
  if (tile.kind === 'business') {
    const owned = next.properties[newPos];
    if (!owned) {
      next = { ...next, phase: 'decision', pendingTileIndex: newPos };
      return appendLog(next, `${active.name} landed on ${tile.name} ($${tile.price}).`, undefined, active.id);
    }
    if (owned.ownerId === active.id) {
      if (owned.level < 3) {
        next = { ...next, phase: 'decision', pendingTileIndex: newPos };
        return appendLog(next, `${active.name} can upgrade ${tile.name}.`, undefined, active.id);
      }
      next = appendLog(next, `${active.name} visited flagship ${tile.name}.`, undefined, active.id);
      return advanceTycoonTurn(next);
    }
    // Pay rent to owner
    const owner = next.players.find((p) => p.id === owned.ownerId);
    const rent = getPropertyRent(next, newPos);
    const updatedPlayers = next.players.map((p) => {
      if (p.id === active.id) return { ...p, cash: p.cash - rent, expensesPaid: p.expensesPaid + rent };
      if (p.id === owned.ownerId) return { ...p, cash: p.cash + rent, incomeEarned: p.incomeEarned + rent };
      return p;
    });
    next = { ...next, players: updatedPlayers };
    const payerAfter = updatedPlayers.find((p) => p.id === active.id)!;
    if (payerAfter.cash < -400) {
      payerAfter.bankrupt = true;
      // Release bankrupt properties
      const cleanProps = { ...next.properties };
      for (const [k, v] of Object.entries(cleanProps)) {
        if (v.ownerId === payerAfter.id) delete cleanProps[Number(k)];
      }
      next = { ...next, properties: cleanProps };
      next = appendLog(next, `${active.name} went bankrupt paying rent to ${owner?.name}!`, -rent, active.id);
    } else {
      next = appendLog(next, `${active.name} paid $${rent} rent to ${owner?.name} (${tile.name}).`, -rent, active.id);
    }
    return advanceTycoonTurn(next);
  }

  if (tile.kind === 'tax') {
    const tax = tile.index === 5 ? 120 : 180;
    active.cash -= tax;
    active.expensesPaid += tax;
    next = appendLog(next, `${active.name} paid $${tax} at ${tile.name}.`, -tax, active.id);
    return advanceTycoonTurn(next);
  }

  if (tile.kind === 'bonus') {
    active.cash += 220;
    active.incomeEarned += 220;
    next = appendLog(next, `${active.name} received $220 ${tile.name}!`, 220, active.id);
    return advanceTycoonTurn(next);
  }

  if (tile.kind === 'market') {
    const idx = marketIndex ?? Math.floor(Math.random() * MARKET_EVENTS.length);
    const ev = MARKET_EVENTS[idx % MARKET_EVENTS.length];
    active.cash += ev.delta;
    if (ev.delta >= 0) active.incomeEarned += ev.delta;
    else active.expensesPaid += Math.abs(ev.delta);
    next = appendLog(next, `${active.name}: ${ev.text}`, ev.delta, active.id);
    return advanceTycoonTurn(next);
  }

  if (tile.kind === 'chamber') {
    active.cash += 120;
    active.incomeEarned += 120;
    next = appendLog(next, `${active.name} attended ${tile.name} (+$120 networking bonus).`, 120, active.id);
    return advanceTycoonTurn(next);
  }

  return advanceTycoonTurn(next);
}

export function buyPendingProperty(state: TycoonState): TycoonState {
  if (state.phase !== 'decision' || state.pendingTileIndex === null) return state;
  const tile = TYCOON_BOARD[state.pendingTileIndex];
  const active = state.players[state.activePlayerIndex];
  if (!tile.price || active.cash < tile.price || state.properties[tile.index]) return state;

  const players = state.players.map((p, i) =>
    i === state.activePlayerIndex ? { ...p, cash: p.cash - tile.price!, expensesPaid: p.expensesPaid + tile.price! } : p,
  );
  const properties = {
    ...state.properties,
    [tile.index]: { tileIndex: tile.index, ownerId: active.id, level: 0 },
  };
  let next = appendLog(
    { ...state, players, properties },
    `${active.name} acquired ${tile.name} for $${tile.price}.`,
    -tile.price,
    active.id,
  );
  return advanceTycoonTurn(next);
}

export function upgradePendingProperty(state: TycoonState): TycoonState {
  if (state.phase !== 'decision' || state.pendingTileIndex === null) return state;
  const tile = TYCOON_BOARD[state.pendingTileIndex];
  const prop = state.properties[state.pendingTileIndex];
  const active = state.players[state.activePlayerIndex];
  if (!prop || prop.ownerId !== active.id || prop.level >= 3 || !tile.upgradeCost) return state;
  if (active.cash < tile.upgradeCost) return state;

  const players = state.players.map((p, i) =>
    i === state.activePlayerIndex
      ? { ...p, cash: p.cash - tile.upgradeCost!, expensesPaid: p.expensesPaid + tile.upgradeCost! }
      : p,
  );
  const newLevel = prop.level + 1;
  const properties = {
    ...state.properties,
    [tile.index]: { ...prop, level: newLevel },
  };
  const next = appendLog(
    { ...state, players, properties },
    `${active.name} upgraded ${tile.name} to ${UPGRADE_LABELS[newLevel]} (-$${tile.upgradeCost}).`,
    -tile.upgradeCost,
    active.id,
  );
  return advanceTycoonTurn(next);
}

export function skipTycoonDecision(state: TycoonState): TycoonState {
  if (state.phase !== 'decision') return state;
  const active = state.players[state.activePlayerIndex];
  const next = appendLog(state, `${active.name} held capital this turn.`, undefined, active.id);
  return advanceTycoonTurn(next);
}

export function takeTycoonLoan(state: TycoonState, playerId: string, amount = 400): TycoonState {
  const players = state.players.map((p) => {
    if (p.id !== playerId) return p;
    if (p.loan + amount > 1200) return p;
    return { ...p, cash: p.cash + amount, loan: p.loan + amount };
  });
  const p = players.find((pl) => pl.id === playerId);
  if (!p) return state;
  return appendLog({ ...state, players }, `${p.name} drew a $${amount} bank loan.`, amount, playerId);
}

export function repayTycoonLoan(state: TycoonState, playerId: string, amount = 400): TycoonState {
  const target = state.players.find((pl) => pl.id === playerId);
  if (!target || target.loan <= 0) return state;
  const pay = Math.min(amount, target.loan, Math.max(0, target.cash));
  if (pay <= 0) return state;
  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, cash: p.cash - pay, loan: p.loan - pay } : p,
  );
  return appendLog({ ...state, players }, `${target.name} repaid $${pay} of bank debt.`, -pay, playerId);
}

export function executeTrade(state: TycoonState, offer: TradeOffer): { state: TycoonState; accepted: boolean } {
  const prop = state.properties[offer.tileIndex];
  const buyer = state.players.find((p) => p.id === offer.fromPlayerId);
  const seller = state.players.find((p) => p.id === offer.toPlayerId);
  const tile = TYCOON_BOARD[offer.tileIndex];
  if (!prop || !buyer || !seller || prop.ownerId !== seller.id || buyer.cash < offer.cashOffer) {
    return { state, accepted: false };
  }
  const fairValue = (tile.price ?? 0) + prop.level * (tile.upgradeCost ?? 0);
  if (seller.isAI) {
    const threshold = seller.difficulty === 'hard' ? 1.25 : seller.difficulty === 'medium' ? 1.1 : 0.9;
    if (offer.cashOffer < fairValue * threshold) {
      return {
        state: appendLog(state, `${seller.name} declined $${offer.cashOffer} for ${tile.name}.`),
        accepted: false,
      };
    }
  }
  const players = state.players.map((p) => {
    if (p.id === buyer.id) return { ...p, cash: p.cash - offer.cashOffer, expensesPaid: p.expensesPaid + offer.cashOffer };
    if (p.id === seller.id) return { ...p, cash: p.cash + offer.cashOffer, incomeEarned: p.incomeEarned + offer.cashOffer };
    return p;
  });
  const properties = {
    ...state.properties,
    [offer.tileIndex]: { ...prop, ownerId: buyer.id },
  };
  return {
    state: appendLog(
      { ...state, players, properties },
      `${buyer.name} bought ${tile.name} from ${seller.name} for $${offer.cashOffer}!`,
      undefined,
      buyer.id,
    ),
    accepted: true,
  };
}

export function decideTycoonAIAction(state: TycoonState): 'buy' | 'upgrade' | 'skip' {
  if (state.phase !== 'decision' || state.pendingTileIndex === null) return 'skip';
  const active = state.players[state.activePlayerIndex];
  const tile = TYCOON_BOARD[state.pendingTileIndex];
  const prop = state.properties[state.pendingTileIndex];
  const reserve = active.difficulty === 'hard' ? 280 : active.difficulty === 'medium' ? 180 : 80;

  if (!prop && tile.price) {
    if (active.cash >= tile.price + reserve) return 'buy';
    if (active.difficulty === 'easy' && active.cash >= tile.price) return Math.random() > 0.35 ? 'buy' : 'skip';
    return 'skip';
  }
  if (prop && prop.ownerId === active.id && prop.level < 3 && tile.upgradeCost) {
    if (active.cash >= tile.upgradeCost + reserve) return 'upgrade';
  }
  return 'skip';
}
