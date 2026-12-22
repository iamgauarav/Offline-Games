import { ACHIEVEMENTS, DAILY_CHALLENGES, DAILY_REWARD_SCHEDULE } from './catalog';
import type {
  AppSettings,
  GameId,
  MatchRecord,
  PlayerProfile,
  SavedMatch,
} from './types';

const KEYS = {
  settings: 'parlorbox_settings_v1',
  profiles: 'parlorbox_profiles_v1',
  activeProfileId: 'parlorbox_active_profile_v1',
  savedMatches: 'parlorbox_saved_matches_v1',
  lastGameId: 'parlorbox_last_game_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  musicEnabled: false,
  vibrationEnabled: true,
  language: 'en',
  snakeBoardTheme: 'jungle',
  appBackgroundTheme: 'classic',
};

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProfile(name = 'Player 1', avatarId = 'crown'): PlayerProfile {
  return {
    id: `prof_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    avatarId,
    xp: 0,
    coins: 250,
    totalPlayed: 0,
    totalWins: 0,
    statsByGame: {
      ludo: { played: 0, wins: 0, bestScore: 0 },
      snakeLadder: { played: 0, wins: 0, bestScore: 0 },
      blockPuzzle: { played: 0, wins: 0, bestScore: 0 },
      businessTycoon: { played: 0, wins: 0, bestScore: 0 },
    },
    unlockedAvatars: ['crown', 'compass', 'fox', 'wave'],
    unlockedThemes: ['jungle'],
    unlockedAchievements: [],
    claimedDailyDate: null,
    dailyStreak: 0,
    dailyChallengeProgress: {},
    matchHistory: [],
    createdAt: new Date().toISOString(),
  };
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully in restricted sandboxes
  }
}

export function loadSettings(): AppSettings {
  const parsed = safeRead<Partial<AppSettings>>(KEYS.settings, {});
  return { ...DEFAULT_SETTINGS, ...parsed };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadProfiles(): { profiles: PlayerProfile[]; activeId: string } {
  const list = safeRead<PlayerProfile[]>(KEYS.profiles, []);
  if (!Array.isArray(list) || list.length === 0) {
    const fresh = createDefaultProfile('Player 1', 'crown');
    safeWrite(KEYS.profiles, [fresh]);
    safeWrite(KEYS.activeProfileId, fresh.id);
    return { profiles: [fresh], activeId: fresh.id };
  }
  const activeId = safeRead<string>(KEYS.activeProfileId, list[0].id);
  const exists = list.some((p) => p.id === activeId);
  const resolvedId = exists ? activeId : list[0].id;
  return { profiles: list, activeId: resolvedId };
}

export function saveProfiles(profiles: PlayerProfile[], activeId: string): void {
  safeWrite(KEYS.profiles, profiles);
  safeWrite(KEYS.activeProfileId, activeId);
}

export function loadSavedMatches(): Partial<Record<GameId, SavedMatch>> {
  return safeRead<Partial<Record<GameId, SavedMatch>>>(KEYS.savedMatches, {});
}

export function saveMatchState<T>(match: SavedMatch<T>): void {
  const all = loadSavedMatches();
  all[match.gameId] = match;
  safeWrite(KEYS.savedMatches, all);
}

export function clearSavedMatch(gameId: GameId): void {
  const all = loadSavedMatches();
  delete all[gameId];
  safeWrite(KEYS.savedMatches, all);
}

export function loadLastGameId(): GameId {
  return safeRead<GameId>(KEYS.lastGameId, 'ludo');
}

export function saveLastGameId(gameId: GameId): void {
  safeWrite(KEYS.lastGameId, gameId);
}

export function resetAllLocalData(): { settings: AppSettings; profiles: PlayerProfile[]; activeId: string } {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
  const fresh = createDefaultProfile('Player 1', 'crown');
  saveSettings(DEFAULT_SETTINGS);
  saveProfiles([fresh], fresh.id);
  return { settings: { ...DEFAULT_SETTINGS }, profiles: [fresh], activeId: fresh.id };
}

export function applyMatchOutcome(
  profile: PlayerProfile,
  record: MatchRecord,
): { updated: PlayerProfile; newlyUnlocked: string[] } {
  const day = todayKey();
  const gameStats = profile.statsByGame[record.gameId] ?? { played: 0, wins: 0, bestScore: 0 };
  const nextBest = Math.max(gameStats.bestScore, record.score ?? 0);

  const nextDaily = { ...profile.dailyChallengeProgress };
  const prefix = `${day}:`;
  for (const ch of DAILY_CHALLENGES) {
    const key = `${prefix}${ch.id}`;
    const existing = nextDaily[key] ?? { value: 0, claimed: false };
    let val = existing.value;
    if (ch.id === 'daily_play_2') val += 1;
    if (ch.id === 'daily_win_1' && record.playerWon) val += 1;
    if (ch.id === 'daily_block_500' && record.gameId === 'blockPuzzle') {
      val = Math.max(val, record.score ?? 0);
    }
    nextDaily[key] = { value: Math.min(ch.goal, val), claimed: existing.claimed };
  }

  let nextProfile: PlayerProfile = {
    ...profile,
    xp: profile.xp + record.xpEarned,
    coins: profile.coins + record.coinsEarned,
    totalPlayed: profile.totalPlayed + 1,
    totalWins: profile.totalWins + (record.playerWon ? 1 : 0),
    statsByGame: {
      ...profile.statsByGame,
      [record.gameId]: {
        played: gameStats.played + 1,
        wins: gameStats.wins + (record.playerWon ? 1 : 0),
        bestScore: nextBest,
      },
    },
    dailyChallengeProgress: nextDaily,
    matchHistory: [record, ...profile.matchHistory].slice(0, 30),
  };

  const newlyUnlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (nextProfile.unlockedAchievements.includes(ach.id)) continue;
    if (ach.metric(nextProfile) >= ach.goal) {
      newlyUnlocked.push(ach.id);
      nextProfile = {
        ...nextProfile,
        coins: nextProfile.coins + ach.rewardCoins,
        xp: nextProfile.xp + ach.rewardXp,
        unlockedAchievements: [...nextProfile.unlockedAchievements, ach.id],
      };
    }
  }

  return { updated: nextProfile, newlyUnlocked };
}

export function getDailyRewardAmount(profile: PlayerProfile): {
  canClaim: boolean;
  amount: number;
  streakDay: number;
} {
  const today = todayKey();
  const canClaim = profile.claimedDailyDate !== today;
  const nextStreakDay = canClaim
    ? (profile.dailyStreak % DAILY_REWARD_SCHEDULE.length) + 1
    : Math.max(1, ((profile.dailyStreak - 1) % DAILY_REWARD_SCHEDULE.length) + 1);
  const amount = DAILY_REWARD_SCHEDULE[nextStreakDay - 1];
  return { canClaim, amount, streakDay: nextStreakDay };
}
