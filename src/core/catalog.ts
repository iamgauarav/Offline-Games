import type {
  AchievementDef,
  AvatarDef,
  BoardThemeDef,
  DailyChallengeDef,
  GameId,
  GameManifest,
  PlayerColorId,
  PlayerColorTheme,
} from './types';

export const HERO_ARTWORK = '/src/assets/images/hero_parlorbox_1797879421321.jpg';

export const GAME_CATALOG: GameManifest[] = [
  {
    id: 'ludo',
    title: 'Ludo',
    shortTitle: 'Ludo',
    category: 'board',
    tagline: 'Race four tokens home across classic safe squares.',
    description: 'Traditional 15×15 board with safe stars, captures, bonus six-rolls, and smart AI.',
    minPlayers: 2,
    maxPlayers: 4,
    supportsAI: true,
    supportsPassAndPlay: true,
    artwork: '/src/assets/images/art_ludo_1797879422643.jpg',
    accentHex: '#E11D48',
    estimatedMinutes: '10–20 min',
  },
  {
    id: 'snakeLadder',
    title: 'Snake & Ladder',
    shortTitle: 'Snakes',
    category: 'board',
    tagline: 'Climb bamboo ladders and dodge winding snakes to 100.',
    description: 'Three handcrafted board themes with exact-100 finish rules and pass-and-play turns.',
    minPlayers: 2,
    maxPlayers: 4,
    supportsAI: true,
    supportsPassAndPlay: true,
    artwork: '/src/assets/images/art_snake_ladder_1797879423696.jpg',
    accentHex: '#059669',
    estimatedMinutes: '5–12 min',
  },
  {
    id: 'blockPuzzle',
    title: 'Block Puzzle',
    shortTitle: 'Blocks',
    category: 'puzzle',
    tagline: 'Fit tactile blocks to clear rows, columns, and combos.',
    description: 'Classic, Timed, Daily Challenge, and local Pass-and-Play high-score battles.',
    minPlayers: 1,
    maxPlayers: 2,
    supportsAI: false,
    supportsPassAndPlay: true,
    artwork: '/src/assets/images/art_block_puzzle_1797879423455.jpg',
    accentHex: '#2563EB',
    estimatedMinutes: '3–10 min',
  },
  {
    id: 'businessTycoon',
    title: 'Business Tycoon',
    shortTitle: 'Tycoon',
    category: 'strategy',
    tagline: 'Acquire businesses, upgrade towers, and lead net worth.',
    description: 'Property trading, loans, rent, monopolies, player trades, and strategic AI rivals.',
    minPlayers: 2,
    maxPlayers: 4,
    supportsAI: true,
    supportsPassAndPlay: true,
    artwork: '/src/assets/images/art_business_tycoon_1797879424442.jpg',
    accentHex: '#D97706',
    estimatedMinutes: '15–30 min',
  },
];

export const FUTURE_GAMES = [
  { id: 'chess', title: 'Chess', category: 'Strategy · 2P', note: 'Modular slot ready' },
  { id: 'carrom', title: 'Carrom', category: 'Flick Board · 2–4P', note: 'Modular slot ready' },
  { id: 'ticTacToe', title: 'Tic Tac Toe', category: 'Classic · 2P', note: 'Modular slot ready' },
  { id: 'sudoku', title: 'Sudoku', category: 'Logic · 1P', note: 'Modular slot ready' },
];

export function getGameById(id: GameId): GameManifest {
  return GAME_CATALOG.find((g) => g.id === id) ?? GAME_CATALOG[0];
}

export const PLAYER_COLORS: Record<PlayerColorId, PlayerColorTheme> = {
  crimson: {
    id: 'crimson',
    label: 'Crimson',
    hex: '#E11D48',
    lightHex: '#FFE4E6',
    darkHex: '#9F1239',
    ringClass: 'ring-rose-500',
    bgClass: 'bg-rose-600',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    hex: '#059669',
    lightHex: '#D1FAE5',
    darkHex: '#065F46',
    ringClass: 'ring-emerald-500',
    bgClass: 'bg-emerald-600',
    textClass: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    hex: '#D97706',
    lightHex: '#FEF3C7',
    darkHex: '#92400E',
    ringClass: 'ring-amber-500',
    bgClass: 'bg-amber-600',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  cobalt: {
    id: 'cobalt',
    label: 'Cobalt',
    hex: '#2563EB',
    lightHex: '#DBEAFE',
    darkHex: '#1E40AF',
    ringClass: 'ring-blue-500',
    bgClass: 'bg-blue-600',
    textClass: 'text-blue-600 dark:text-blue-400',
  },
};

export const AVATAR_LIST: AvatarDef[] = [
  { id: 'crown', label: 'Rook', symbol: '♛', bg: '#1E293B', fg: '#FBBF24', cost: 0 },
  { id: 'compass', label: 'Voyager', symbol: '✦', bg: '#065F46', fg: '#A7F3D0', cost: 0 },
  { id: 'fox', label: 'Strategist', symbol: '◆', bg: '#9F1239', fg: '#FECDD3', cost: 0 },
  { id: 'wave', label: 'Tactician', symbol: '◈', bg: '#1E40AF', fg: '#BFDBFE', cost: 0 },
  { id: 'sun', label: 'Solar', symbol: '☀', bg: '#92400E', fg: '#FDE68A', cost: 250 },
  { id: 'knight', label: 'Knight', symbol: '♞', bg: '#312E81', fg: '#E0E7FF', cost: 400 },
  { id: 'spade', label: 'Ace', symbol: '♠', bg: '#111827', fg: '#F8FAFC', cost: 550 },
  { id: 'gem', label: 'Diamond', symbol: '❖', bg: '#0F766E', fg: '#CCFBF1', cost: 750 },
];

export const BOARD_THEMES: BoardThemeDef[] = [
  {
    id: 'jungle',
    game: 'snakeLadder',
    name: 'Emerald Jungle',
    description: 'Warm bamboo ladders and coral snakes over lush moss tiles.',
    cost: 0,
    swatch: '#059669',
  },
  {
    id: 'royal',
    game: 'snakeLadder',
    name: 'Royal Palace',
    description: 'Gilded marble squares with burgundy serpents and brass ladders.',
    cost: 300,
    swatch: '#B45309',
  },
  {
    id: 'ocean',
    game: 'snakeLadder',
    name: 'Ocean Voyage',
    description: 'Sunlit tide tiles with sea-glass ladders and reef serpents.',
    cost: 450,
    swatch: '#0284C7',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_match',
    title: 'First Move',
    description: 'Complete any match in ParlorBox.',
    rewardCoins: 100,
    rewardXp: 80,
    iconKey: 'play',
    goal: 1,
    metric: (p) => p.totalPlayed,
  },
  {
    id: 'first_win',
    title: 'Tabletop Winner',
    description: 'Win your first match against AI or friends.',
    rewardCoins: 150,
    rewardXp: 120,
    iconKey: 'trophy',
    goal: 1,
    metric: (p) => p.totalWins,
  },
  {
    id: 'ludo_champ',
    title: 'Ludo Champion',
    description: 'Win 3 matches of Ludo.',
    rewardCoins: 250,
    rewardXp: 200,
    iconKey: 'dice',
    goal: 3,
    metric: (p) => p.statsByGame.ludo.wins,
  },
  {
    id: 'snake_climber',
    title: 'Ladder Climber',
    description: 'Reach square 100 in Snake & Ladder 2 times.',
    rewardCoins: 200,
    rewardXp: 160,
    iconKey: 'trending',
    goal: 2,
    metric: (p) => p.statsByGame.snakeLadder.wins,
  },
  {
    id: 'block_scorer',
    title: 'Combo Architect',
    description: 'Score 1,000 points in a single Block Puzzle run.',
    rewardCoins: 250,
    rewardXp: 220,
    iconKey: 'grid',
    goal: 1000,
    metric: (p) => p.statsByGame.blockPuzzle.bestScore,
  },
  {
    id: 'tycoon_mogul',
    title: 'City Mogul',
    description: 'Win a Business Tycoon match.',
    rewardCoins: 300,
    rewardXp: 260,
    iconKey: 'building',
    goal: 1,
    metric: (p) => p.statsByGame.businessTycoon.wins,
  },
  {
    id: 'collector',
    title: 'Coin Collector',
    description: 'Hold at least 1,000 virtual coins.',
    rewardCoins: 200,
    rewardXp: 150,
    iconKey: 'coins',
    goal: 1000,
    metric: (p) => p.coins,
  },
  {
    id: 'veteran',
    title: 'Parlor Regular',
    description: 'Play 10 matches across all games.',
    rewardCoins: 400,
    rewardXp: 350,
    iconKey: 'award',
    goal: 10,
    metric: (p) => p.totalPlayed,
  },
];

export const DAILY_CHALLENGES: DailyChallengeDef[] = [
  {
    id: 'daily_play_2',
    title: 'Double Session',
    description: 'Finish 2 matches today across any game.',
    gameId: 'any',
    goal: 2,
    rewardCoins: 140,
    rewardXp: 90,
  },
  {
    id: 'daily_block_500',
    title: 'Block Builder',
    description: 'Reach 500 points in Block Puzzle.',
    gameId: 'blockPuzzle',
    goal: 500,
    rewardCoins: 120,
    rewardXp: 80,
  },
  {
    id: 'daily_win_1',
    title: 'Claim Victory',
    description: 'Win 1 tabletop match today.',
    gameId: 'any',
    goal: 1,
    rewardCoins: 160,
    rewardXp: 110,
  },
];

export const DAILY_REWARD_SCHEDULE = [75, 100, 125, 160, 200, 250, 350];

export function getLevelFromXp(xp: number): { level: number; current: number; required: number; progressPct: number } {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let req = 200;
  while (remaining >= req) {
    remaining -= req;
    level += 1;
    req = 200 + (level - 1) * 80;
  }
  return {
    level,
    current: remaining,
    required: req,
    progressPct: Math.min(100, Math.round((remaining / req) * 100)),
  };
}
