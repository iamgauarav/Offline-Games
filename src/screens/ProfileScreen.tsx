import React, { useState } from 'react';
import { Plus, Trash2, UserCheck } from 'lucide-react';
import { AVATAR_LIST, GAME_CATALOG, getGameById, getLevelFromXp } from '../core/catalog';
import type { PlayerProfile } from '../core/types';
import { AvatarBadge, ConfirmModal } from '../components/DesignPrimitives';

export function ProfileScreen({
  profiles,
  activeProfile,
  onSwitchProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
}: {
  profiles: PlayerProfile[];
  activeProfile: PlayerProfile;
  onSwitchProfile: (id: string) => void;
  onCreateProfile: (name: string) => void;
  onUpdateProfile: (patch: { name?: string; avatarId?: string }) => void;
  onDeleteProfile: (id: string) => void;
}) {
  const [nameInput, setNameInput] = useState(activeProfile.name);
  const [newProfileName, setNewProfileName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const lvl = getLevelFromXp(activeProfile.xp);
  const winRate =
    activeProfile.totalPlayed > 0
      ? Math.round((activeProfile.totalWins / activeProfile.totalPlayed) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Player Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage local player profiles, avatars, statistics, and match history.
        </p>
      </div>

      {/* Active Profile Card */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarBadge avatarId={activeProfile.avatarId} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="active-profile-name" className="sr-only">
                Profile name
              </label>
              <input
                id="active-profile-name"
                type="text"
                maxLength={18}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={() => {
                  const trimmed = nameInput.trim();
                  if (trimmed && trimmed !== activeProfile.name) {
                    onUpdateProfile({ name: trimmed });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const trimmed = nameInput.trim();
                    if (trimmed) onUpdateProfile({ name: trimmed });
                  }
                }}
                className="px-3 py-2 min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#121822] border border-slate-200 dark:border-[#2D3A4D] text-lg font-bold text-slate-900 dark:text-white focus:outline-2 focus:outline-amber-500"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = nameInput.trim();
                  if (trimmed) onUpdateProfile({ name: trimmed });
                }}
                className="px-4 min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save Name
              </button>
            </div>
            <div className="mt-3 max-w-md">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Level {lvl.level}</span>
                <span className="font-mono tabular-nums">
                  {lvl.current} / {lvl.required} XP
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${lvl.progressPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Avatar quick switch */}
        <div className="mt-5 pt-5 border-t border-slate-100 dark:border-[#263142]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">Unlocked Avatars</p>
          <div className="flex flex-wrap gap-2">
            {AVATAR_LIST.filter((a) => activeProfile.unlockedAvatars.includes(a.id)).map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => onUpdateProfile({ avatarId: av.id })}
                aria-label={`Equip ${av.label} avatar`}
                className={`p-1 rounded-xl cursor-pointer transition-transform ${
                  activeProfile.avatarId === av.id
                    ? 'ring-2 ring-amber-500 scale-105'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <AvatarBadge avatarId={av.id} size="md" />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-slate-100 dark:border-[#263142] grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Played</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {activeProfile.totalPlayed}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Wins</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {activeProfile.totalWins}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Win Rate</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
              {winRate}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Virtual Coins</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-0.5">
              {activeProfile.coins.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Per-game Stats Table */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Game Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#263142] text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Game</th>
                <th className="py-2.5 px-3 font-medium text-right">Played</th>
                <th className="py-2.5 px-3 font-medium text-right">Wins</th>
                <th className="py-2.5 pl-3 font-medium text-right">Best Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#263142]">
              {GAME_CATALOG.map((g) => {
                const st = activeProfile.statsByGame[g.id];
                return (
                  <tr key={g.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">{g.title}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{st.played}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{st.wins}</td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{st.bestScore.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Multiple Local Profiles */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Local Profiles</h2>
        <div className="space-y-2.5">
          {profiles.map((p) => {
            const isActive = p.id === activeProfile.id;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#121822]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge avatarId={p.avatarId} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.name}</p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Lv {getLevelFromXp(p.xp).level} · {p.coins.toLocaleString()} coins
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <UserCheck className="w-4 h-4" />
                      Active
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchProfile(p.id);
                          setNameInput(p.name);
                        }}
                        className="px-3 min-h-[38px] rounded-lg border border-slate-200 dark:border-[#2D3A4D] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#1E2735] cursor-pointer"
                      >
                        Switch
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p.id)}
                        aria-label={`Delete profile ${p.name}`}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = newProfileName.trim();
            if (!trimmed) return;
            onCreateProfile(trimmed);
            setNameInput(trimmed);
            setNewProfileName('');
          }}
        >
          <label htmlFor="new-profile-input" className="sr-only">
            New profile name
          </label>
          <input
            id="new-profile-input"
            type="text"
            maxLength={18}
            placeholder="Add family member profile..."
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            className="flex-1 px-3.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#121822] border border-slate-200 dark:border-[#2D3A4D] text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-amber-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-amber-500 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>
      </section>

      {/* Match History */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Match History</h2>
        {activeProfile.matchHistory.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
            No matches completed yet. Start any game from the hub to track your results here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#263142]">
            {activeProfile.matchHistory.slice(0, 12).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {getGameById(m.gameId).title} · {m.mode}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Winner: {m.winnerName} · {new Date(m.playedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <span className={m.playerWon ? 'text-emerald-600 dark:text-emerald-400 font-semibold text-xs' : 'text-slate-500 dark:text-slate-400 text-xs'}>
                    {m.playerWon ? 'Won' : 'Played'}
                  </span>
                  <p className="text-xs text-amber-600 dark:text-amber-400">+{m.coinsEarned} coins</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete local profile?"
        message="This permanently removes this profile's coins, stats, and history from this device."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteProfile(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
