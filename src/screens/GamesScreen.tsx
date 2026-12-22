import React, { useState } from 'react';
import { FUTURE_GAMES, GAME_CATALOG } from '../core/catalog';
import type { GameId, PlayerProfile } from '../core/types';
import { GameArtwork } from '../components/DesignPrimitives';

type CategoryFilter = 'all' | 'board' | 'puzzle' | 'strategy';

export function GamesScreen({
  profile,
  onSelectGame,
}: {
  profile: PlayerProfile;
  onSelectGame: (gameId: GameId) => void;
}) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const filtered = filter === 'all' ? GAME_CATALOG : GAME_CATALOG.filter((g) => g.category === filter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Games Library</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            All titles run fully offline with local pass-and-play support.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#18202B] self-start">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'board', label: 'Board' },
              { id: 'puzzle', label: 'Puzzle' },
              { id: 'strategy', label: 'Strategy' },
            ] as { id: CategoryFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#263244] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((game) => {
          const stats = profile.statsByGame[game.id];
          return (
            <article
              key={game.id}
              className="grid grid-cols-1 sm:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142]"
            >
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-slate-200 dark:bg-slate-800">
                <GameArtwork
                  src={game.artwork}
                  alt={`${game.title} board preview`}
                  accentHex={game.accentHex}
                  className="w-full h-full"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {game.category.charAt(0).toUpperCase() + game.category.slice(1)} · {game.minPlayers === game.maxPlayers ? `${game.minPlayers}P` : `${game.minPlayers}–${game.maxPlayers}P`} · {game.estimatedMinutes}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{game.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {game.description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#263142] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {stats.played} played · {stats.wins} wins
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className="px-5 min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Configure & Play
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modular Expansion Roadmap */}
      <section className="mt-10 pt-8 border-t border-slate-200 dark:border-[#263142]">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Expansion Architecture</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Future games plug directly into the shared lobby, AI engine, and save system.
        </p>
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {FUTURE_GAMES.map((fg) => (
            <div
              key={fg.id}
              className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-[#2D3A4D] bg-slate-50/50 dark:bg-[#131922]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{fg.category}</p>
              <p className="mt-1 text-base font-semibold text-slate-800 dark:text-slate-200">{fg.title}</p>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Coming later</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
