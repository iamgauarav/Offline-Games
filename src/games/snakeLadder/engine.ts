import type { Difficulty, PlayerColorId, PlayerSeatConfig } from '../../core/types';

export type SnakeBoardThemeId = 'jungle' | 'royal' | 'ocean';

export interface SnakeLadderLayout {
  theme: SnakeBoardThemeId;
  name: string;
  snakes: Record<number, number>; // head -> tail (head > tail)
  ladders: Record<number, number>; // bottom -> top (bottom < top)
  palette: {
    frame: string;
    tileA: string;
    tileB: string;
    text: string;
    snakePrimary: string;
    snakeAccent: string;
    ladderRail: string;
    ladderRung: string;
    finishBg: string;
  };
}

export const SNAKE_BOARD_LAYOUTS: Record<SnakeBoardThemeId, SnakeLadderLayout> = {
  jungle: {
    theme: 'jungle',
    name: 'Emerald Jungle',
    snakes: { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 },
    ladders: { 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 99 },
    palette: {
      frame: '#14532D',
      tileA: '#ECFDF5',
      tileB: '#BBF7D0',
      text: '#064E3B',
      snakePrimary: '#DC2626',
      snakeAccent: '#F59E0B',
      ladderRail: '#92400E',
      ladderRung: '#D97706',
      finishBg: '#F59E0B',
    },
  },
  royal: {
    theme: 'royal',
    name: 'Royal Palace',
    snakes: { 17: 7, 38: 15, 54: 34, 62: 18, 74: 48, 88: 24, 92: 70, 97: 65 },
    ladders: { 3: 22, 11: 29, 20: 41, 32: 52, 46: 76, 58: 79, 68: 89, 77: 95 },
    palette: {
      frame: '#451A03',
      tileA: '#FFFBEB',
      tileB: '#FDE68A',
      text: '#451A03',
      snakePrimary: '#9F1239',
      snakeAccent: '#FBBF24',
      ladderRail: '#78350F',
      ladderRung: '#F59E0B',
      finishBg: '#B45309',
    },
  },
  ocean: {
    theme: 'ocean',
    name: 'Ocean Voyage',
    snakes: { 23: 5, 42: 19, 55: 29, 69: 45, 79: 39, 86: 52, 94: 67, 99: 63 },
    ladders: { 2: 24, 12: 33, 25: 47, 35: 57, 48: 72, 60: 81, 70: 90, 74: 96 },
    palette: {
      frame: '#0C4A6E',
      tileA: '#F0F9FF',
      tileB: '#BAE6FD',
      text: '#0C4A6E',
      snakePrimary: '#EA580C',
      snakeAccent: '#FDE047',
      ladderRail: '#0F766E',
      ladderRung: '#2DD4BF',
      finishBg: '#0284C7',
    },
  },
};

export interface SnakePlayerState {
  id: string;
  name: string;
  avatarId: string;
  color: PlayerColorId;
  isAI: boolean;
  difficulty: Difficulty;
  position: number; // 0 = off board start, 1..100
  snakesHit: number;
  laddersClimbed: number;
  finishedRank: number | null;
}

export interface SnakeLadderState {
  theme: SnakeBoardThemeId;
  players: SnakePlayerState[];
  activePlayerIndex: number;
  diceValue: number | null;
  phase: 'roll' | 'finished';
  lastEvent: string;
  turnCount: number;
  rankings: string[];
  lastJump: { from: number; to: number; type: 'snake' | 'ladder' } | null;
}

export interface SnakeRollOutcome {
  state: SnakeLadderState;
  startPos: number;
  landedPos: number;
  finalPos: number;
  jumpType: 'snake' | 'ladder' | null;
  overshot: boolean;
  bonusTurn: boolean;
  winner: boolean;
}

export function squareToGrid(square: number): { r: number; c: number } {
  const clamped = Math.max(1, Math.min(100, square));
  const zero = clamped - 1;
  const rowFromBottom = Math.floor(zero / 10);
  const colInRow = zero % 10;
  const c = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
  const r = 9 - rowFromBottom;
  return { r, c };
}

export function createSnakeLadderGame(
  seats: PlayerSeatConfig[],
  theme: SnakeBoardThemeId = 'jungle',
): SnakeLadderState {
  const players: SnakePlayerState[] = seats.map((s) => ({
    id: s.id,
    name: s.name,
    avatarId: s.avatarId,
    color: s.color,
    isAI: s.isAI,
    difficulty: s.difficulty,
    position: 0,
    snakesHit: 0,
    laddersClimbed: 0,
    finishedRank: null,
  }));

  return {
    theme,
    players,
    activePlayerIndex: 0,
    diceValue: null,
    phase: 'roll',
    lastEvent: `${players[0].name} rolls first.`,
    turnCount: 1,
    rankings: [],
    lastJump: null,
  };
}

function nextSnakePlayer(players: SnakePlayerState[], current: number): number {
  const n = players.length;
  for (let i = 1; i <= n; i++) {
    const idx = (current + i) % n;
    if (players[idx].finishedRank === null) return idx;
  }
  return current;
}

export function applySnakeRoll(state: SnakeLadderState, dice: number): SnakeRollOutcome {
  if (state.phase === 'finished') {
    const cur = state.players[state.activePlayerIndex];
    return {
      state,
      startPos: cur.position,
      landedPos: cur.position,
      finalPos: cur.position,
      jumpType: null,
      overshot: false,
      bonusTurn: false,
      winner: false,
    };
  }

  const layout = SNAKE_BOARD_LAYOUTS[state.theme];
  const players = state.players.map((p) => ({ ...p }));
  const active = players[state.activePlayerIndex];
  const startPos = active.position;
  let landedPos = startPos + dice;
  let finalPos = landedPos;
  let jumpType: 'snake' | 'ladder' | null = null;
  let overshot = false;
  let winner = false;
  let rankings = [...state.rankings];

  if (landedPos > 100) {
    overshot = true;
    landedPos = startPos;
    finalPos = startPos;
  } else {
    if (layout.ladders[landedPos] !== undefined) {
      finalPos = layout.ladders[landedPos];
      jumpType = 'ladder';
      active.laddersClimbed += 1;
    } else if (layout.snakes[landedPos] !== undefined) {
      finalPos = layout.snakes[landedPos];
      jumpType = 'snake';
      active.snakesHit += 1;
    }
    active.position = finalPos;
  }

  let phase: SnakeLadderState['phase'] = 'roll';
  if (finalPos === 100) {
    rankings.push(active.id);
    active.finishedRank = rankings.length;
    winner = rankings.length === 1;
    phase = 'finished';
    // Rank remaining players by position descending
    const rest = players
      .filter((p) => p.finishedRank === null)
      .sort((a, b) => b.position - a.position);
    for (const r of rest) {
      rankings.push(r.id);
      r.finishedRank = rankings.length;
    }
  }

  const bonusTurn = phase !== 'finished' && dice === 6;
  const nextIdx = phase === 'finished' ? state.activePlayerIndex : bonusTurn ? state.activePlayerIndex : nextSnakePlayer(players, state.activePlayerIndex);

  let event = `${active.name} rolled ${dice} → square ${finalPos}.`;
  if (overshot) event = `${active.name} rolled ${dice} — needs exact roll to reach 100.`;
  else if (jumpType === 'ladder') event = `${active.name} climbed a ladder from ${landedPos} to ${finalPos}!`;
  else if (jumpType === 'snake') event = `${active.name} slid down a snake from ${landedPos} to ${finalPos}!`;
  if (winner) event = `${active.name} reached square 100 and won!`;
  else if (bonusTurn) event += ' Bonus roll!';

  return {
    state: {
      theme: state.theme,
      players,
      activePlayerIndex: nextIdx,
      diceValue: dice,
      phase,
      lastEvent: event,
      turnCount: bonusTurn ? state.turnCount : state.turnCount + 1,
      rankings,
      lastJump: jumpType ? { from: landedPos, to: finalPos, type: jumpType } : null,
    },
    startPos,
    landedPos,
    finalPos,
    jumpType,
    overshot,
    bonusTurn,
    winner,
  };
}
