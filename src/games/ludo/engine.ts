import type { Difficulty, PlayerColorId, PlayerSeatConfig } from '../../core/types';

export interface Coord {
  r: number;
  c: number;
}

export const MAIN_TRACK: Coord[] = [
  // Crimson side (0..4)
  { r: 6, c: 1 }, { r: 6, c: 2 }, { r: 6, c: 3 }, { r: 6, c: 4 }, { r: 6, c: 5 },
  // Up to top (5..10)
  { r: 5, c: 6 }, { r: 4, c: 6 }, { r: 3, c: 6 }, { r: 2, c: 6 }, { r: 1, c: 6 }, { r: 0, c: 6 },
  // Top turn (11..12)
  { r: 0, c: 7 }, { r: 0, c: 8 },
  // Emerald start (13..17)
  { r: 1, c: 8 }, { r: 2, c: 8 }, { r: 3, c: 8 }, { r: 4, c: 8 }, { r: 5, c: 8 },
  // Right arm (18..23)
  { r: 6, c: 9 }, { r: 6, c: 10 }, { r: 6, c: 11 }, { r: 6, c: 12 }, { r: 6, c: 13 }, { r: 6, c: 14 },
  // Right turn (24..25)
  { r: 7, c: 14 }, { r: 8, c: 14 },
  // Amber start (26..30)
  { r: 8, c: 13 }, { r: 8, c: 12 }, { r: 8, c: 11 }, { r: 8, c: 10 }, { r: 8, c: 9 },
  // Bottom arm (31..36)
  { r: 9, c: 8 }, { r: 10, c: 8 }, { r: 11, c: 8 }, { r: 12, c: 8 }, { r: 13, c: 8 }, { r: 14, c: 8 },
  // Bottom turn (37..38)
  { r: 14, c: 7 }, { r: 14, c: 6 },
  // Cobalt start (39..43)
  { r: 13, c: 6 }, { r: 12, c: 6 }, { r: 11, c: 6 }, { r: 10, c: 6 }, { r: 9, c: 6 },
  // Left arm (44..49)
  { r: 8, c: 5 }, { r: 8, c: 4 }, { r: 8, c: 3 }, { r: 8, c: 2 }, { r: 8, c: 1 }, { r: 8, c: 0 },
  // Left turn (50..51)
  { r: 7, c: 0 }, { r: 6, c: 0 },
];

export const START_INDEX: Record<PlayerColorId, number> = {
  crimson: 0,
  emerald: 13,
  amber: 26,
  cobalt: 39,
};

export const HOME_PATH: Record<PlayerColorId, Coord[]> = {
  crimson: [{ r: 7, c: 1 }, { r: 7, c: 2 }, { r: 7, c: 3 }, { r: 7, c: 4 }, { r: 7, c: 5 }, { r: 7, c: 6 }],
  emerald: [{ r: 1, c: 7 }, { r: 2, c: 7 }, { r: 3, c: 7 }, { r: 4, c: 7 }, { r: 5, c: 7 }, { r: 6, c: 7 }],
  amber: [{ r: 7, c: 13 }, { r: 7, c: 12 }, { r: 7, c: 11 }, { r: 7, c: 10 }, { r: 7, c: 9 }, { r: 7, c: 8 }],
  cobalt: [{ r: 13, c: 7 }, { r: 12, c: 7 }, { r: 11, c: 7 }, { r: 10, c: 7 }, { r: 9, c: 7 }, { r: 8, c: 7 }],
};

export const YARD_SLOTS: Record<PlayerColorId, Coord[]> = {
  crimson: [{ r: 1.7, c: 1.7 }, { r: 1.7, c: 3.3 }, { r: 3.3, c: 1.7 }, { r: 3.3, c: 3.3 }],
  emerald: [{ r: 1.7, c: 10.7 }, { r: 1.7, c: 12.3 }, { r: 3.3, c: 10.7 }, { r: 3.3, c: 12.3 }],
  amber: [{ r: 10.7, c: 10.7 }, { r: 10.7, c: 12.3 }, { r: 12.3, c: 10.7 }, { r: 12.3, c: 12.3 }],
  cobalt: [{ r: 10.7, c: 1.7 }, { r: 10.7, c: 3.3 }, { r: 12.3, c: 1.7 }, { r: 12.3, c: 3.3 }],
};

export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const FINISH_PROGRESS = 56;

export interface LudoPlayerState {
  id: string;
  name: string;
  avatarId: string;
  color: PlayerColorId;
  isAI: boolean;
  difficulty: Difficulty;
  tokens: number[]; // -1 = yard, 0..50 = track, 51..55 = home stretch, 56 = finished
  captures: number;
  finishedRank: number | null;
}

export interface LudoState {
  players: LudoPlayerState[];
  activePlayerIndex: number;
  diceValue: number | null;
  phase: 'roll' | 'move' | 'finished';
  consecutiveSixes: number;
  lastEvent: string;
  turnCount: number;
  rankings: string[]; // player IDs in finish order
}

export interface MoveOutcome {
  state: LudoState;
  captured: boolean;
  finishedToken: boolean;
  bonusTurn: boolean;
  movedFrom: number;
  movedTo: number;
  tokenIndex: number;
  playerWon: boolean;
}

export function createLudoGame(seats: PlayerSeatConfig[]): LudoState {
  const orderedColors: PlayerColorId[] =
    seats.length === 2
      ? ['crimson', 'amber']
      : seats.length === 3
        ? ['crimson', 'emerald', 'amber']
        : ['crimson', 'emerald', 'amber', 'cobalt'];

  const players: LudoPlayerState[] = seats.map((s, idx) => ({
    id: s.id,
    name: s.name,
    avatarId: s.avatarId,
    color: s.color || orderedColors[idx % 4],
    isAI: s.isAI,
    difficulty: s.difficulty,
    tokens: [-1, -1, -1, -1],
    captures: 0,
    finishedRank: null,
  }));

  return {
    players,
    activePlayerIndex: 0,
    diceValue: null,
    phase: 'roll',
    consecutiveSixes: 0,
    lastEvent: `${players[0].name} rolls first.`,
    turnCount: 1,
    rankings: [],
  };
}

export function getGlobalTrackIndex(color: PlayerColorId, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (START_INDEX[color] + progress) % 52;
}

export function getTokenCoord(color: PlayerColorId, progress: number, tokenIdx: number): Coord {
  if (progress < 0) return YARD_SLOTS[color][tokenIdx];
  if (progress <= 50) {
    return MAIN_TRACK[(START_INDEX[color] + progress) % 52];
  }
  const homeIdx = Math.min(5, progress - 51);
  return HOME_PATH[color][homeIdx];
}

export function getValidTokenIndices(player: LudoPlayerState, dice: number): number[] {
  const valid: number[] = [];
  for (let i = 0; i < player.tokens.length; i++) {
    const p = player.tokens[i];
    if (p === FINISH_PROGRESS) continue;
    if (p === -1) {
      if (dice === 6) valid.push(i);
    } else if (p + dice <= FINISH_PROGRESS) {
      valid.push(i);
    }
  }
  return valid;
}

export function nextActiveIndex(players: LudoPlayerState[], current: number): number {
  const len = players.length;
  for (let step = 1; step <= len; step++) {
    const idx = (current + step) % len;
    if (players[idx].finishedRank === null) return idx;
  }
  return current;
}

export function applyLudoRoll(state: LudoState, dice: number): LudoState {
  if (state.phase !== 'roll') return state;
  const active = state.players[state.activePlayerIndex];
  const nextSixes = dice === 6 ? state.consecutiveSixes + 1 : 0;

  if (nextSixes >= 3) {
    const nextIdx = nextActiveIndex(state.players, state.activePlayerIndex);
    return {
      ...state,
      diceValue: dice,
      phase: 'roll',
      consecutiveSixes: 0,
      activePlayerIndex: nextIdx,
      turnCount: state.turnCount + 1,
      lastEvent: `${active.name} rolled three 6s — turn forfeited!`,
    };
  }

  const valid = getValidTokenIndices(active, dice);
  if (valid.length === 0) {
    const nextIdx = nextActiveIndex(state.players, state.activePlayerIndex);
    return {
      ...state,
      diceValue: dice,
      phase: 'roll',
      consecutiveSixes: dice === 6 ? 0 : 0,
      activePlayerIndex: nextIdx,
      turnCount: state.turnCount + 1,
      lastEvent: `${active.name} rolled ${dice} — no valid moves.`,
    };
  }

  return {
    ...state,
    diceValue: dice,
    phase: 'move',
    consecutiveSixes: nextSixes,
    lastEvent: `${active.name} rolled ${dice}. Choose a token.`,
  };
}

export function applyLudoMove(state: LudoState, tokenIndex: number): MoveOutcome {
  const dice = state.diceValue;
  if (state.phase !== 'move' || dice === null) {
    return {
      state,
      captured: false,
      finishedToken: false,
      bonusTurn: false,
      movedFrom: -1,
      movedTo: -1,
      tokenIndex,
      playerWon: false,
    };
  }

  const active = state.players[state.activePlayerIndex];
  const valid = getValidTokenIndices(active, dice);
  if (!valid.includes(tokenIndex)) {
    return {
      state,
      captured: false,
      finishedToken: false,
      bonusTurn: false,
      movedFrom: active.tokens[tokenIndex],
      movedTo: active.tokens[tokenIndex],
      tokenIndex,
      playerWon: false,
    };
  }

  const players = state.players.map((p) => ({ ...p, tokens: [...p.tokens] }));
  const mover = players[state.activePlayerIndex];
  const movedFrom = mover.tokens[tokenIndex];
  const movedTo = movedFrom === -1 ? 0 : movedFrom + dice;
  mover.tokens[tokenIndex] = movedTo;

  let captured = false;
  let capturedName = '';
  const globalIdx = getGlobalTrackIndex(mover.color, movedTo);
  if (globalIdx !== null && !SAFE_TRACK_INDICES.has(globalIdx)) {
    for (let pi = 0; pi < players.length; pi++) {
      if (pi === state.activePlayerIndex) continue;
      const opp = players[pi];
      for (let ti = 0; ti < opp.tokens.length; ti++) {
        const oppGlobal = getGlobalTrackIndex(opp.color, opp.tokens[ti]);
        if (oppGlobal === globalIdx) {
          opp.tokens[ti] = -1;
          captured = true;
          capturedName = opp.name;
          mover.captures += 1;
        }
      }
    }
  }

  const finishedToken = movedTo === FINISH_PROGRESS;
  let rankings = [...state.rankings];
  let playerWon = false;

  if (mover.tokens.every((t) => t === FINISH_PROGRESS) && mover.finishedRank === null) {
    rankings.push(mover.id);
    mover.finishedRank = rankings.length;
    playerWon = true;
  }

  const unfinished = players.filter((p) => p.finishedRank === null);
  let phase: LudoState['phase'] = 'roll';
  let nextIdx = state.activePlayerIndex;
  let nextSixes = state.consecutiveSixes;
  let bonusTurn = false;

  if (unfinished.length <= 1) {
    if (unfinished.length === 1) {
      rankings.push(unfinished[0].id);
      unfinished[0].finishedRank = rankings.length;
    }
    phase = 'finished';
  } else if (!playerWon && (dice === 6 || captured || finishedToken)) {
    bonusTurn = true;
    nextIdx = state.activePlayerIndex;
    if (captured || finishedToken) nextSixes = 0;
  } else {
    nextIdx = nextActiveIndex(players, state.activePlayerIndex);
    nextSixes = 0;
  }

  let event = `${mover.name} moved a token ${dice} spaces.`;
  if (movedFrom === -1) event = `${mover.name} brought a token onto the board.`;
  if (captured) event = `${mover.name} captured ${capturedName}'s token! Bonus roll.`;
  else if (finishedToken && !playerWon) event = `${mover.name} brought a token home! Bonus roll.`;
  else if (playerWon) event = `${mover.name} finished in #${mover.finishedRank} place!`;
  else if (bonusTurn && dice === 6) event = `${mover.name} rolled a 6 — roll again!`;

  return {
    state: {
      players,
      activePlayerIndex: nextIdx,
      diceValue: dice,
      phase,
      consecutiveSixes: nextSixes,
      lastEvent: event,
      turnCount: bonusTurn ? state.turnCount : state.turnCount + 1,
      rankings,
    },
    captured,
    finishedToken,
    bonusTurn,
    movedFrom,
    movedTo,
    tokenIndex,
    playerWon,
  };
}

export function chooseLudoAIMove(state: LudoState, dice: number, difficulty: Difficulty): number {
  const player = state.players[state.activePlayerIndex];
  const valid = getValidTokenIndices(player, dice);
  if (valid.length <= 1) return valid[0] ?? 0;

  if (difficulty === 'easy') {
    return valid[Math.floor(Math.random() * valid.length)];
  }

  const scoreMove = (ti: number): number => {
    const cur = player.tokens[ti];
    const target = cur === -1 ? 0 : cur + dice;
    let score = 0;

    if (target === FINISH_PROGRESS) score += 140;
    if (cur === -1) score += difficulty === 'hard' ? 55 : 40;

    const targetGlobal = getGlobalTrackIndex(player.color, target);
    const curGlobal = getGlobalTrackIndex(player.color, cur);

    // Capturing opponent
    if (targetGlobal !== null && !SAFE_TRACK_INDICES.has(targetGlobal)) {
      for (let pi = 0; pi < state.players.length; pi++) {
        if (pi === state.activePlayerIndex) continue;
        for (const oppTok of state.players[pi].tokens) {
          if (getGlobalTrackIndex(state.players[pi].color, oppTok) === targetGlobal) {
            score += difficulty === 'hard' ? 120 : 85;
          }
        }
      }
    }

    // Entering home stretch or safe square
    if (target >= 51 && cur < 51) score += 65;
    if (targetGlobal !== null && SAFE_TRACK_INDICES.has(targetGlobal)) score += 30;

    if (difficulty === 'hard') {
      // Avoid landing in front of opponents within 6 steps
      if (targetGlobal !== null && !SAFE_TRACK_INDICES.has(targetGlobal)) {
        for (let pi = 0; pi < state.players.length; pi++) {
          if (pi === state.activePlayerIndex) continue;
          for (const oppTok of state.players[pi].tokens) {
            const oppG = getGlobalTrackIndex(state.players[pi].color, oppTok);
            if (oppG === null) continue;
            const dist = (targetGlobal - oppG + 52) % 52;
            if (dist >= 1 && dist <= 6) score -= 28;
          }
        }
      }
      // Escape danger if currently threatened
      if (curGlobal !== null && !SAFE_TRACK_INDICES.has(curGlobal)) {
        for (let pi = 0; pi < state.players.length; pi++) {
          if (pi === state.activePlayerIndex) continue;
          for (const oppTok of state.players[pi].tokens) {
            const oppG = getGlobalTrackIndex(state.players[pi].color, oppTok);
            if (oppG === null) continue;
            const dist = (curGlobal - oppG + 52) % 52;
            if (dist >= 1 && dist <= 6) score += 32;
          }
        }
      }
      // Advance furthest token slightly
      score += target * 0.6;
    } else {
      score += target * 0.35;
    }
    return score;
  };

  let bestIdx = valid[0];
  let bestScore = -Infinity;
  for (const idx of valid) {
    const sc = scoreMove(idx);
    if (sc > bestScore) {
      bestScore = sc;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export function computeLudoScore(player: LudoPlayerState): number {
  const progressSum = player.tokens.reduce((acc, t) => acc + Math.max(0, t), 0);
  const rankBonus = player.finishedRank === 1 ? 250 : player.finishedRank === 2 ? 120 : 0;
  return progressSum * 2 + player.captures * 60 + rankBonus;
}
