import React, { useState } from 'react';
import { ArrowLeft, Bot, Play, RotateCcw, Users } from 'lucide-react';
import { AVATAR_LIST, BOARD_THEMES, getGameById, PLAYER_COLORS } from '../core/catalog';
import type {
  BlockPuzzleMode,
  Difficulty,
  GameId,
  PlayerColorId,
  PlayerProfile,
  PlayerSeatConfig,
  SavedMatch,
  TycoonVictoryMode,
} from '../core/types';
import { AvatarBadge, GameArtwork } from './DesignPrimitives';

const DEFAULT_COLORS: PlayerColorId[] = ['crimson', 'emerald', 'amber', 'cobalt'];
const DEFAULT_NAMES = ['Alex', 'Maya', 'Sam', 'Jordan'];

export interface LaunchConfig {
  gameId: GameId;
  seats: PlayerSeatConfig[];
  snakeTheme?: 'jungle' | 'royal' | 'ocean';
  blockMode?: BlockPuzzleMode;
  tycoonVictoryMode?: TycoonVictoryMode;
  resumeSaved?: boolean;
}

export function LocalLobby({
  gameId,
  profile,
  savedMatch,
  preferredSnakeTheme,
  onBack,
  onStart,
  onClearSaved,
}: {
  gameId: GameId;
  profile: PlayerProfile;
  savedMatch?: SavedMatch;
  preferredSnakeTheme: 'jungle' | 'royal' | 'ocean';
  onBack: () => void;
  onStart: (config: LaunchConfig) => void;
  onClearSaved: (gameId: GameId) => void;
}) {
  const game = getGameById(gameId);
  const isBlockPuzzle = gameId === 'blockPuzzle';

  const [blockMode, setBlockMode] = useState<BlockPuzzleMode>('classic');
  const [snakeTheme, setSnakeTheme] = useState<'jungle' | 'royal' | 'ocean'>(preferredSnakeTheme);
  const [tycoonVictoryMode, setTycoonVictoryMode] = useState<TycoonVictoryMode>('netWorth');
  const [playerCount, setPlayerCount] = useState<number>(isBlockPuzzle ? 1 : 2);
  const [seats, setSeats] = useState<PlayerSeatConfig[]>(() =>
    [0, 1, 2, 3].map((idx) => ({
      id: `seat_${idx + 1}`,
      name: idx === 0 ? profile.name : DEFAULT_NAMES[idx],
      avatarId: idx === 0 ? profile.avatarId : AVATAR_LIST[idx % AVATAR_LIST.length].id,
      color: gameId === 'ludo' && idx === 1 ? 'amber' : DEFAULT_COLORS[idx],
      isAI: !isBlockPuzzle && idx >= 1,
      difficulty: 'medium',
    })),
  );

  const visibleCount = isBlockPuzzle ? (blockMode === 'versus' ? 2 : 1) : playerCount;
  const activeSeats = seats.slice(0, visibleCount);

  const updateSeat = (idx: number, patch: Partial<PlayerSeatConfig>) => {
    setSeats((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const applyColor = (idx: number, color: PlayerColorId) => {
    setSeats((prev) => {
      const next = [...prev];
      const existingIdx = next.findIndex((s, i) => i < visibleCount && i !== idx && s.color === color);
      if (existingIdx !== -1) {
        next[existingIdx] = { ...next[existingIdx], color: next[idx].color };
      }
      next[idx] = { ...next[idx], color };
      return next;
    });
  };

  const handleLaunch = () => {
    onStart({
      gameId,
      seats: activeSeats.map((s, i) => ({
        ...s,
        name: s.name.trim() || (s.isAI ? `Bot ${i + 1}` : `Player ${i + 1}`),
      })),
      snakeTheme,
      blockMode,
      tycoonVictoryMode,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Games
      </button>

      {/* Hero summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142]">
        <div className="md:col-span-5 relative aspect-[4/3] md:aspect-auto">
          <GameArtwork
            src={game.artwork}
            alt={`${game.title} tabletop artwork`}
            accentHex={game.accentHex}
            className="w-full h-full"
          />
        </div>
        <div className="md:col-span-7 p-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Local Lobby · {game.minPlayers === game.maxPlayers ? `${game.minPlayers} Player` : `${game.minPlayers}–${game.maxPlayers} Players`} · {game.estimatedMinutes}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-slate-900 dark:text-white">{game.title}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {game.description}
          </p>

          {savedMatch && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[#263142] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Saved match found</p>
                <p>{savedMatch.playersSummary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onClearSaved(gameId)}
                  className="px-3 min-h-[40px] rounded-xl text-xs font-medium border border-slate-200 dark:border-[#2D3A4D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={() => onStart({ gameId, seats: activeSeats, snakeTheme, blockMode, tycoonVictoryMode, resumeSaved: true })}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Resume Match
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mode / Rules Config */}
      <section className="mt-6 bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 sm:p-6">
        {isBlockPuzzle ? (
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Select Mode</h2>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'classic', label: 'Classic', desc: 'Endless high score' },
                  { id: 'timed', label: 'Timed', desc: '2-minute sprint' },
                  { id: 'daily', label: 'Daily Seed', desc: 'Same pieces today' },
                  { id: 'versus', label: 'Pass & Play', desc: '2-player score duel' },
                ] as { id: BlockPuzzleMode; label: string; desc: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setBlockMode(m.id)}
                  className={`p-3.5 min-h-[68px] rounded-xl border text-left transition-colors cursor-pointer ${
                    blockMode === m.id
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-[#263142] hover:bg-slate-50 dark:hover:bg-[#1E2735] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <p className="text-sm font-semibold">{m.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Number of Players</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Mix human pass-and-play seats with AI opponents on this device.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0F141C] self-start">
              {[2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPlayerCount(num)}
                  className={`px-4 min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    playerCount === num
                      ? 'bg-white dark:bg-[#243041] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {num}P
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Snake Theme Picker */}
        {gameId === 'snakeLadder' && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#263142]">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Board Theme</h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {BOARD_THEMES.map((theme) => {
                const unlocked = profile.unlockedThemes.includes(theme.id);
                const selected = snakeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setSnakeTheme(theme.id as 'jungle' | 'royal' | 'ocean')}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      !unlocked
                        ? 'opacity-55 cursor-not-allowed border-slate-200 dark:border-[#263142]'
                        : selected
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 cursor-pointer'
                          : 'border-slate-200 dark:border-[#263142] hover:bg-slate-50 dark:hover:bg-[#1E2735] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: theme.swatch }} />
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{theme.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {unlocked ? theme.description : `Unlock in Rewards (${theme.cost} coins)`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tycoon Victory Mode */}
        {gameId === 'businessTycoon' && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#263142]">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Victory Condition</h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'netWorth', label: 'Net Worth Target', desc: 'First to $3,200 empire value' },
                  { id: 'rounds', label: '14-Round Sprint', desc: 'Richest player after round 14' },
                  { id: 'elimination', label: 'Last Tycoon', desc: 'Outlast bankrupt opponents' },
                ] as { id: TycoonVictoryMode; label: string; desc: string }[]
              ).map((vm) => (
                <button
                  key={vm.id}
                  type="button"
                  onClick={() => setTycoonVictoryMode(vm.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    tycoonVictoryMode === vm.id
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                      : 'border-slate-200 dark:border-[#263142] hover:bg-slate-50 dark:hover:bg-[#1E2735]'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{vm.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{vm.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Seat Editor */}
        {(!isBlockPuzzle || blockMode === 'versus') && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#263142]">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">Players & Opponents</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeSeats.map((seat, idx) => (
                <div
                  key={seat.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-[#263142] bg-slate-50/70 dark:bg-[#131922]"
                >
                  <div className="flex items-center gap-3">
                    <AvatarBadge avatarId={seat.avatarId} size="md" ringColor={seat.color} />
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`player-name-${idx}`} className="sr-only">
                        Player {idx + 1} name
                      </label>
                      <input
                        id={`player-name-${idx}`}
                        type="text"
                        maxLength={16}
                        value={seat.name}
                        onChange={(e) => updateSeat(idx, { name: e.target.value })}
                        className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#2D3A4D] text-sm font-medium text-slate-900 dark:text-white focus:outline-2 focus:outline-amber-500"
                      />
                    </div>
                  </div>

                  {/* Color & Human/AI controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5" role="group" aria-label={`Color for player ${idx + 1}`}>
                      {DEFAULT_COLORS.map((cid) => (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => applyColor(idx, cid)}
                          aria-label={`${PLAYER_COLORS[cid].label} color`}
                          className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                            seat.color === cid ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#131922]' : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: PLAYER_COLORS[cid].hex }}
                        />
                      ))}
                    </div>

                    {!isBlockPuzzle && idx > 0 && (
                      <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-[#1D2633]">
                        <button
                          type="button"
                          onClick={() => updateSeat(idx, { isAI: false })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                            !seat.isAI ? 'bg-white dark:bg-[#2A374A] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5" />
                          Human
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSeat(idx, { isAI: true })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                            seat.isAI ? 'bg-white dark:bg-[#2A374A] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <Bot className="w-3.5 h-3.5" />
                          AI
                        </button>
                      </div>
                    )}
                  </div>

                  {/* AI difficulty & Avatar quick pick */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {AVATAR_LIST.filter((a) => profile.unlockedAvatars.includes(a.id)).slice(0, 5).map((av) => (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => updateSeat(idx, { avatarId: av.id })}
                          aria-label={`Choose ${av.label} avatar`}
                          className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer ${
                            seat.avatarId === av.id ? 'ring-2 ring-amber-500' : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: av.bg, color: av.fg }}
                        >
                          {av.symbol}
                        </button>
                      ))}
                    </div>

                    {!isBlockPuzzle && seat.isAI && (
                      <select
                        aria-label={`AI difficulty for ${seat.name}`}
                        value={seat.difficulty}
                        onChange={(e) => updateSeat(idx, { difficulty: e.target.value as Difficulty })}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#2D3A4D] text-slate-800 dark:text-slate-100"
                      >
                        <option value="easy">Easy AI</option>
                        <option value="medium">Medium AI</option>
                        <option value="hard">Hard AI</option>
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            data-start="true"
            onClick={handleLaunch}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 min-h-[50px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            Start {game.title}
          </button>
        </div>
      </section>
    </div>
  );
}
