import React, { useState } from 'react';
import { Award, Check, Coins, Dices, Grid3x3, Building2, Play, TrendingUp, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, AVATAR_LIST, BOARD_THEMES } from '../core/catalog';
import type { PlayerProfile } from '../core/types';
import { AvatarBadge } from '../components/DesignPrimitives';

function AchIcon({ name }: { name: string }) {
  const cls = 'w-5 h-5';
  switch (name) {
    case 'play': return <Play className={cls} />;
    case 'trophy': return <Trophy className={cls} />;
    case 'dice': return <Dices className={cls} />;
    case 'trending': return <TrendingUp className={cls} />;
    case 'grid': return <Grid3x3 className={cls} />;
    case 'building': return <Building2 className={cls} />;
    case 'coins': return <Coins className={cls} />;
    default: return <Award className={cls} />;
  }
}

export function AchievementsScreen({
  profile,
  onUnlockAvatar,
  onEquipAvatar,
  onUnlockTheme,
  onSelectTheme,
  activeSnakeTheme,
}: {
  profile: PlayerProfile;
  onUnlockAvatar: (id: string, cost: number) => void;
  onEquipAvatar: (id: string) => void;
  onUnlockTheme: (id: string, cost: number) => void;
  onSelectTheme: (id: 'jungle' | 'royal' | 'ocean') => void;
  activeSnakeTheme: 'jungle' | 'royal' | 'ocean';
}) {
  const [tab, setTab] = useState<'badges' | 'unlocks'>('badges');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Rewards & Achievements</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Earn virtual coins by playing offline matches and unlock new avatars and boards.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">Available Balance</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {profile.coins.toLocaleString()} coins
          </p>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#18202B] mb-6">
        <button
          type="button"
          onClick={() => setTab('badges')}
          className={`px-4 min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
            tab === 'badges' ? 'bg-white dark:bg-[#263244] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Achievements ({profile.unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('unlocks')}
          className={`px-4 min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
            tab === 'unlocks' ? 'bg-white dark:bg-[#263244] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Avatars & Themes
        </button>
      </div>

      {tab === 'badges' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const val = Math.min(ach.goal, ach.metric(profile));
            const unlocked = profile.unlockedAchievements.includes(ach.id);
            const pct = Math.round((val / ach.goal) * 100);
            return (
              <div
                key={ach.id}
                className={`p-5 rounded-2xl border bg-white dark:bg-[#18202B] ${
                  unlocked ? 'border-amber-400/70 dark:border-amber-500/50' : 'border-slate-200 dark:border-[#263142]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <AchIcon name={ach.iconKey} />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">{ach.title}</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ach.description}</p>
                    </div>
                  </div>
                  {unlocked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <Check className="w-4 h-4" />
                      Unlocked
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${unlocked ? 'bg-amber-500' : 'bg-slate-400 dark:bg-slate-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                    {val}/{ach.goal}
                  </span>
                </div>
                <p className="mt-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Reward: +{ach.rewardCoins} coins · +{ach.rewardXp} XP
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Player Avatars</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {AVATAR_LIST.map((av) => {
                const owned = profile.unlockedAvatars.includes(av.id);
                const equipped = profile.avatarId === av.id;
                const canAfford = profile.coins >= av.cost;
                return (
                  <div
                    key={av.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] flex flex-col items-center text-center"
                  >
                    <AvatarBadge avatarId={av.id} size="lg" />
                    <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">{av.label}</p>
                    <button
                      type="button"
                      disabled={equipped || (!owned && !canAfford)}
                      onClick={() => (owned ? onEquipAvatar(av.id) : onUnlockAvatar(av.id, av.cost))}
                      className={`mt-3 w-full min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                        equipped
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : owned
                            ? 'bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800'
                            : canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {equipped ? 'Equipped' : owned ? 'Equip' : `${av.cost} coins`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Snake & Ladder Board Themes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {BOARD_THEMES.map((theme) => {
                const owned = profile.unlockedThemes.includes(theme.id);
                const selected = activeSnakeTheme === theme.id;
                const canAfford = profile.coins >= theme.cost;
                return (
                  <div
                    key={theme.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] flex flex-col"
                  >
                    <div className="h-10 rounded-xl mb-3" style={{ backgroundColor: theme.swatch }} />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{theme.name}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex-1">{theme.description}</p>
                    <button
                      type="button"
                      disabled={selected || (!owned && !canAfford)}
                      onClick={() =>
                        owned
                          ? onSelectTheme(theme.id as 'jungle' | 'royal' | 'ocean')
                          : onUnlockTheme(theme.id, theme.cost)
                      }
                      className={`mt-4 w-full min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                        selected
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : owned
                            ? 'bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800'
                            : canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {selected ? 'Active Theme' : owned ? 'Set Default' : `Unlock · ${theme.cost} coins`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
