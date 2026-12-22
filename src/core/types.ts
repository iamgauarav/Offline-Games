export type GameId = 'ludo' | 'snakeLadder' | 'blockPuzzle' | 'businessTycoon';

export type NavTab = 'home' | 'games' | 'achievements' | 'profile' | 'settings';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ThemeMode = 'light' | 'dark';

export type LanguageCode = 'en' | 'es' | 'fr' | 'hi';

export type PlayerColorId = 'crimson' | 'emerald' | 'amber' | 'cobalt';

export interface PlayerColorTheme {
  id: PlayerColorId;
  label: string;
  hex: string;
  lightHex: string;
  darkHex: string;
  ringClass: string;
  bgClass: string;
  textClass: string;
}

export interface PlayerSeatConfig {
  id: string;
  name: string;
  avatarId: string;
  color: PlayerColorId;
  isAI: boolean;
  difficulty: Difficulty;
}

export interface GameManifest {
  id: GameId;
  title: string;
  shortTitle: string;
  category: 'board' | 'puzzle' | 'strategy';
  tagline: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  supportsAI: boolean;
  supportsPassAndPlay: boolean;
  artwork: string;
  accentHex: string;
  estimatedMinutes: string;
}

export interface MatchRecord {
  id: string;
  gameId: GameId;
  playedAt: string;
  mode: string;
  players: { name: string; isAI: boolean; score?: number; rank: number; color: PlayerColorId }[];
  winnerName: string;
  playerWon: boolean;
  coinsEarned: number;
  xpEarned: number;
  score?: number;
}

export interface GameStats {
  played: number;
  wins: number;
  bestScore: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  avatarId: string;
  xp: number;
  coins: number;
  totalPlayed: number;
  totalWins: number;
  statsByGame: Record<GameId, GameStats>;
  unlockedAvatars: string[];
  unlockedThemes: string[];
  unlockedAchievements: string[];
  claimedDailyDate: string | null;
  dailyStreak: number;
  dailyChallengeProgress: Record<string, { value: number; claimed: boolean }>;
  matchHistory: MatchRecord[];
  createdAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: LanguageCode;
  snakeBoardTheme: 'jungle' | 'royal' | 'ocean';
  appBackgroundTheme: 'classic' | 'walnut' | 'slate';
}

export interface AvatarDef {
  id: string;
  label: string;
  symbol: string;
  bg: string;
  fg: string;
  cost: number;
}

export interface BoardThemeDef {
  id: string;
  game: 'snakeLadder' | 'global';
  name: string;
  description: string;
  cost: number;
  swatch: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  iconKey: string;
  goal: number;
  metric: (profile: PlayerProfile) => number;
}

export interface DailyChallengeDef {
  id: string;
  title: string;
  description: string;
  gameId: GameId | 'any';
  goal: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface SavedMatch<T = unknown> {
  gameId: GameId;
  savedAt: string;
  label: string;
  playersSummary: string;
  state: T;
}

export type BlockPuzzleMode = 'classic' | 'timed' | 'daily' | 'versus';
export type TycoonVictoryMode = 'netWorth' | 'rounds' | 'elimination';
