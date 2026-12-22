import React from 'react';
import { Gift, Play, RotateCcw, Settings } from 'lucide-react';
import {
  DAILY_CHALLENGES,
  GAME_CATALOG,
  getGameById,
  getLevelFromXp,
  HERO_ARTWORK,
} from '../core/catalog';
import { t } from '../core/i18n';
import { getDailyRewardAmount, todayKey } from '../core/storage';
import type { AppSettings, GameId, NavTab, PlayerProfile, SavedMatch } from '../core/types';
import { AvatarBadge, GameArtwork, ParlorLogoMark, PWAInstallButton } from '../components/DesignPrimitives';

export function HomeScreen({
  profile,
  settings,
  savedMatches,
  lastGameId,
  onSelectGame,
  onResumeGame,
  onClaimDailyReward,
  onClaimChallenge,
  onNavigate,
}: {
  profile: PlayerProfile;
  settings: AppSettings;
  savedMatches: Partial<Record<GameId, SavedMatch>>;
  lastGameId: GameId;
  onSelectGame: (gameId: GameId) => void;
  onResumeGame: (gameId: GameId) => void;
  onClaimDailyReward: () => void;
  onClaimChallenge: (challengeId: string) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const { level } = getLevelFromXp(profile.xp);
  const daily = getDailyRewardAmount(profile);
  const featured = getGameById(lastGameId);
  const savedList = Object.values(savedMatches).filter(Boolean) as SavedMatch[];
  const today = todayKey();
  const winRate = profile.totalPlayed > 0 ? Math.round((profile.totalWins / profile.totalPlayed) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-12">
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden">
            <ParlorLogoMark size={34} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t(settings.language, 'welcome_back')}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
              {profile.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            aria-label={`Coin balance ${profile.coins.toLocaleString()}`}
            className="text-right px-3 py-1.5 min-h-[44px] rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] hover:border-amber-500 transition-colors cursor-pointer"
          >
            <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none">
              Coins · Lv {level}
            </span>
            <span className="block font-mono text-sm font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-0.5 leading-tight">
              {profile.coins.toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open player profile"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-amber-500 cursor-pointer shrink-0"
          >
            <AvatarBadge avatarId={profile.avatarId} size="md" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open settings"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E2735] transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Featured Hero Banner with Left Calm Negative Space */}
      <section className="relative rounded-2xl overflow-hidden bg-[#141B24] min-h-[220px] sm:min-h-[260px] flex items-center">
        <GameArtwork
          src={HERO_ARTWORK}
          alt="Luxury tabletop game setup with wooden dice and ceramic tokens"
          accentHex="#D97706"
          className="absolute inset-0 w-full h-full object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F141C]/95 via-[#0F141C]/88 to-[#0F141C]/65 sm:via-[#0F141C]/75 sm:to-[#0F141C]/20"
        />
        <div className="relative z-10 p-6 sm:p-9 max-w-lg">
          <p className="text-xs font-medium text-amber-400">
            {t(settings.language, 'featured_game')} · {featured.title}
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white leading-[1.1] tracking-tight">
            Play together, completely offline.
          </h2>
          <p className="mt-2.5 text-sm text-slate-200 leading-relaxed max-w-md">
            {t(settings.language, 'tagline')}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={() => onSelectGame(featured.id)}
              className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {t(settings.language, 'play_now')} · {featured.shortTitle}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="px-4 min-h-[46px] rounded-xl bg-[#0F141C]/75 border border-white/25 hover:bg-[#0F141C]/90 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {t(settings.language, 'all_games')}
            </button>
          </div>
        </div>
      </section>

      {/* Four Games Grid */}
      <section className="mt-7">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Choose a Game</h2>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="text-sm font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            View catalog
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {GAME_CATALOG.map((game) => (
            <article
              key={game.id}
              className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-slate-800">
                <GameArtwork
                  src={game.artwork}
                  alt={`${game.title} illustration`}
                  accentHex={game.accentHex}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {game.minPlayers === game.maxPlayers ? `${game.minPlayers}P` : `${game.minPlayers}–${game.maxPlayers}P`}
                  <span aria-hidden="true"> · </span>
                  {game.supportsAI ? 'Pass & Play / AI' : 'Solo / 2P Duel'}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{game.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {game.tagline}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectGame(game.id)}
                  aria-label={`Play ${game.title}`}
                  className="mt-4 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-600 hover:bg-slate-800 dark:hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Play
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Continue Saved Match Banner */}
      {savedList.length > 0 && (
        <section className="mt-6 bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t(settings.language, 'continue_match')}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Saved locally</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedList.map((saved) => {
              const g = getGameById(saved.gameId);
              return (
                <div
                  key={saved.gameId}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#121822]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{g.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{saved.playersSummary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResumeGame(saved.gameId)}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Resume
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Daily Reward + Challenges + Stats */}
      <section className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Daily Login Reward */}
        <div className="lg:col-span-5 bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t(settings.language, 'daily_reward')}
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Day {daily.streakDay} / 7
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {daily.canClaim
                ? `Claim today's bonus of ${daily.amount} virtual coins offline.`
                : `Come back tomorrow to extend your streak.`}
            </p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Today's Bonus</p>
                <p className="text-3xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  +{daily.amount}
                </p>
              </div>
              <button
                type="button"
                disabled={!daily.canClaim}
                onClick={onClaimDailyReward}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap"
              >
                <Gift className="w-4 h-4" />
                {daily.canClaim ? t(settings.language, 'claim_reward') : t(settings.language, 'claimed')}
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#263142] grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Played</p>
              <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">{profile.totalPlayed}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Wins</p>
              <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">{profile.totalWins}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Win Rate</p>
              <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">{winRate}%</p>
            </div>
          </div>
        </div>

        {/* Daily Challenges */}
        <div className="lg:col-span-7 bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(settings.language, 'daily_challenges')}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">{today}</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#263142]">
            {DAILY_CHALLENGES.map((ch) => {
              const prog = profile.dailyChallengeProgress[`${today}:${ch.id}`] ?? { value: 0, claimed: false };
              const done = prog.value >= ch.goal;
              const pct = Math.min(100, Math.round((prog.value / ch.goal) * 100));
              return (
                <div key={ch.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{ch.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ch.description}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {prog.value}/{ch.goal}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!done || prog.claimed}
                    onClick={() => onClaimChallenge(ch.id)}
                    className="px-3.5 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    {prog.claimed ? 'Claimed' : done ? `Claim +${ch.rewardCoins}` : `+${ch.rewardCoins}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
