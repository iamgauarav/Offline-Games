import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { audio } from '../../core/audio';
import { PLAYER_COLORS } from '../../core/catalog';
import { clearSavedMatch, saveMatchState } from '../../core/storage';
import type { MatchRecord, PlayerSeatConfig } from '../../core/types';
import {
  applySnakeRoll,
  createSnakeLadderGame,
  SNAKE_BOARD_LAYOUTS,
  squareToGrid,
  type SnakeBoardThemeId,
  type SnakeLadderState,
} from './engine';
import {
  AnimatedDie,
  AvatarBadge,
  GameTopBar,
  PauseModal,
  ResultModal,
} from '../../components/DesignPrimitives';

const CELL = 60;
const BOARD_PX = 600;

function cellCenter(sq: number): { x: number; y: number } {
  const { r, c } = squareToGrid(sq);
  return { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL };
}

function LadderSvg({ from, to, rail, rung }: { from: number; to: number; rail: string; rung: string }) {
  const a = cellCenter(from);
  const b = cellCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 9;
  const ny = (dx / len) * 9;
  const steps = Math.max(3, Math.floor(len / 26));

  return (
    <g opacity="0.93">
      {/* Subtle drop shadow */}
      <line x1={a.x + nx + 2} y1={a.y + ny + 3} x2={b.x + nx + 2} y2={b.y + ny + 3} stroke="rgba(0,0,0,0.18)" strokeWidth="5.5" strokeLinecap="round" />
      <line x1={a.x - nx + 2} y1={a.y - ny + 3} x2={b.x - nx + 2} y2={b.y - ny + 3} stroke="rgba(0,0,0,0.18)" strokeWidth="5.5" strokeLinecap="round" />
      {/* Rungs */}
      {Array.from({ length: steps }, (_, i) => {
        const t = (i + 0.5) / steps;
        const rx = a.x + dx * t;
        const ry = a.y + dy * t;
        return (
          <line
            key={i}
            x1={rx + nx}
            y1={ry + ny}
            x2={rx - nx}
            y2={ry - ny}
            stroke={rung}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        );
      })}
      {/* Rails */}
      <line x1={a.x + nx} y1={a.y + ny} x2={b.x + nx} y2={b.y + ny} stroke={rail} strokeWidth="5" strokeLinecap="round" />
      <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} stroke={rail} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function SnakeSvg({ from, to, primary, accent }: { from: number; to: number; primary: string; accent: string }) {
  const head = cellCenter(from);
  const tail = cellCenter(to);
  const dx = tail.x - head.x;
  const dy = tail.y - head.y;
  const len = Math.hypot(dx, dy);
  const sway = from % 2 === 0 ? 1 : -1;
  const px = (-dy / len) * 28 * sway;
  const py = (dx / len) * 28 * sway;
  const c1x = head.x + dx * 0.3 + px;
  const c1y = head.y + dy * 0.3 + py;
  const c2x = head.x + dx * 0.7 - px;
  const c2y = head.y + dy * 0.7 - py;
  const d = `M ${head.x} ${head.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tail.x} ${tail.y}`;

  return (
    <g opacity="0.94">
      <path d={d} fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="14" strokeLinecap="round" transform="translate(2,3)" />
      <path d={d} fill="none" stroke={primary} strokeWidth="12" strokeLinecap="round" />
      <path d={d} fill="none" stroke={accent} strokeWidth="4" strokeDasharray="8 10" strokeLinecap="round" />
      {/* Forked tongue */}
      <path d={`M ${head.x} ${head.y - 8} L ${head.x - 3} ${head.y - 16} M ${head.x} ${head.y - 8} L ${head.x + 3} ${head.y - 16}`} stroke="#7F1D1D" strokeWidth="1.8" strokeLinecap="round" />
      {/* Head */}
      <circle cx={head.x} cy={head.y} r="9.5" fill={primary} stroke="#FFFFFF" strokeWidth="2" />
      <circle cx={head.x - 3.3} cy={head.y - 2} r="2" fill="#FFFFFF" />
      <circle cx={head.x + 3.3} cy={head.y - 2} r="2" fill="#FFFFFF" />
      <circle cx={head.x - 3.3} cy={head.y - 2} r="1" fill="#0F172A" />
      <circle cx={head.x + 3.3} cy={head.y - 2} r="1" fill="#0F172A" />
    </g>
  );
}

export function SnakeLadderView({
  initialSeats,
  initialTheme,
  initialState,
  unlockedThemes,
  soundEnabled,
  onToggleSound,
  onMatchFinished,
  onExit,
}: {
  initialSeats: PlayerSeatConfig[];
  initialTheme: SnakeBoardThemeId;
  initialState?: SnakeLadderState;
  unlockedThemes: string[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMatchFinished: (record: MatchRecord) => void;
  onExit: () => void;
}) {
  const [state, setState] = useState<SnakeLadderState>(
    () => initialState ?? createSnakeLadderGame(initialSeats, initialTheme),
  );
  const [rolling, setRolling] = useState(false);
  const [paused, setPaused] = useState(false);
  const recordedRef = useRef(false);
  const layout = SNAKE_BOARD_LAYOUTS[state.theme];
  const activePlayer = state.players[state.activePlayerIndex];

  useEffect(() => {
    if (state.phase === 'finished') {
      clearSavedMatch('snakeLadder');
      return;
    }
    saveMatchState<SnakeLadderState>({
      gameId: 'snakeLadder',
      savedAt: new Date().toISOString(),
      label: 'Snake & Ladder',
      playersSummary: state.players.map((p) => p.name).join(' vs '),
      state,
    });
  }, [state]);

  useEffect(() => {
    if (state.phase !== 'finished' || recordedRef.current) return;
    recordedRef.current = true;
    const winnerId = state.rankings[0];
    const winner = state.players.find((p) => p.id === winnerId) ?? state.players[0];
    const playerWon = !winner.isAI && winner.id === state.players[0].id;
    const coins = playerWon ? 120 : 35;
    const xp = playerWon ? 95 : 40;
    audio.play(playerWon ? 'win' : 'lose');
    onMatchFinished({
      id: `snake_${Date.now()}`,
      gameId: 'snakeLadder',
      playedAt: new Date().toISOString(),
      mode: `${state.players.length}P ${layout.name}`,
      players: state.players.map((p) => ({
        name: p.name,
        isAI: p.isAI,
        rank: p.finishedRank ?? state.players.length,
        score: p.position,
        color: p.color,
      })),
      winnerName: winner.name,
      playerWon,
      coinsEarned: coins,
      xpEarned: xp,
      score: state.players[0].position,
    });
  }, [state, layout.name, onMatchFinished]);

  const handleRoll = useCallback(() => {
    if (rolling || paused || state.phase === 'finished') return;
    setRolling(true);
    audio.play('dice');
    window.setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      setRolling(false);
      const out = applySnakeRoll(state, value);
      if (out.jumpType === 'ladder') audio.play('ladder');
      else if (out.jumpType === 'snake') audio.play('snake');
      else audio.play('step');
      setState(out.state);
    }, 360);
  }, [rolling, paused, state]);

  useEffect(() => {
    if (paused || rolling || state.phase === 'finished' || !activePlayer.isAI) return;
    const timer = window.setTimeout(handleRoll, 780);
    return () => window.clearTimeout(timer);
  }, [activePlayer, paused, rolling, state.phase, handleRoll]);

  const handleRestart = () => {
    recordedRef.current = false;
    setPaused(false);
    setState(createSnakeLadderGame(initialSeats, state.theme));
  };

  const winner = state.players.find((p) => p.id === state.rankings[0]) ?? state.players[0];
  const rankings = state.rankings.map((id, i) => {
    const p = state.players.find((pl) => pl.id === id)!;
    return {
      rank: i + 1,
      name: p.name,
      color: p.color,
      metric: `Sq ${p.position} · ${p.laddersClimbed}L / ${p.snakesHit}S`,
    };
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F141C]">
      <GameTopBar
        title="Snake & Ladder"
        subtitle={`${layout.name} · Turn ${state.turnCount}`}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPause={() => setPaused(true)}
        onExit={onExit}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div
            className="w-full max-w-[560px] aspect-square rounded-2xl overflow-hidden shadow-lg border-[6px]"
            style={{ borderColor: layout.palette.frame }}
          >
            <svg viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`} className="w-full h-full block select-none" role="img" aria-label="Snake and Ladder board">
              {/* 100 Squares */}
              {Array.from({ length: 100 }, (_, i) => {
                const sq = i + 1;
                const { r, c } = squareToGrid(sq);
                const isAlt = (r + c) % 2 === 0;
                const fill = sq === 100 ? layout.palette.finishBg : isAlt ? layout.palette.tileA : layout.palette.tileB;
                return (
                  <g key={sq}>
                    <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill={fill} stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
                    <text
                      x={c * CELL + 7}
                      y={r * CELL + 16}
                      fontSize="12"
                      fontWeight="700"
                      fill={sq === 100 ? '#FFFFFF' : layout.palette.text}
                      opacity={sq === 100 ? 1 : 0.72}
                    >
                      {sq}
                    </text>
                  </g>
                );
              })}

              {/* Ladders */}
              {Object.entries(layout.ladders).map(([b, top]) => (
                <LadderSvg
                  key={`l-${b}`}
                  from={Number(b)}
                  to={top}
                  rail={layout.palette.ladderRail}
                  rung={layout.palette.ladderRung}
                />
              ))}

              {/* Snakes */}
              {Object.entries(layout.snakes).map(([h, t]) => (
                <SnakeSvg
                  key={`s-${h}`}
                  from={Number(h)}
                  to={t}
                  primary={layout.palette.snakePrimary}
                  accent={layout.palette.snakeAccent}
                />
              ))}

              {/* Player Tokens */}
              {state.players.map((p, idx) => {
                const pos = p.position === 0 ? 1 : p.position;
                const center = cellCenter(pos);
                const offX = p.position === 0 ? -12 + (idx % 2) * 14 : -10 + (idx % 2) * 20;
                const offY = p.position === 0 ? 16 : -6 + Math.floor(idx / 2) * 16;
                return (
                  <g
                    key={p.id}
                    transform={`translate(${center.x + offX}, ${center.y + offY})`}
                    style={{ transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                    opacity={p.position === 0 ? 0.78 : 1}
                  >
                    <circle cy="2" r="11" fill="rgba(0,0,0,0.3)" />
                    <circle r="11" fill={PLAYER_COLORS[p.color].hex} stroke="#FFFFFF" strokeWidth="2.4" />
                    <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
                      {p.name.charAt(0).toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarBadge avatarId={activePlayer.avatarId} size="lg" ringColor={activePlayer.color} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Active Turn · {activePlayer.isAI ? 'AI' : 'Your Turn'}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">{activePlayer.name}</h2>
                </div>
              </div>
              <AnimatedDie
                value={state.diceValue}
                rolling={rolling}
                size={60}
                disabled={rolling || activePlayer.isAI || state.phase === 'finished'}
                onClick={handleRoll}
                label={`Roll dice for ${activePlayer.name}`}
              />
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 min-h-[20px]">{state.lastEvent}</p>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={handleRoll}
                disabled={rolling || activePlayer.isAI || state.phase === 'finished'}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Dices className="w-4 h-4" />
                {rolling ? 'Rolling...' : 'Roll Dice'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart Snake and Ladder"
                className="inline-flex items-center justify-center w-12 min-h-[48px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Standings</h3>
            <div className="divide-y divide-slate-100 dark:divide-[#263142]">
              {[...state.players]
                .sort((a, b) => b.position - a.position)
                .map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: PLAYER_COLORS[p.color].hex }} />
                      <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {p.name} {p.isAI ? '(AI)' : ''}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                      Sq {p.position}/100 · {p.laddersClimbed}L · {p.snakesHit}S
                    </span>
                  </div>
                ))}
            </div>
          </section>

          {unlockedThemes.length > 1 && (
            <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-4 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Board Theme</span>
              <div className="flex items-center gap-1.5">
                {(['jungle', 'royal', 'ocean'] as SnakeBoardThemeId[])
                  .filter((th) => unlockedThemes.includes(th))
                  .map((th) => (
                    <button
                      key={th}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, theme: th }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        state.theme === th
                          ? 'bg-slate-900 text-white dark:bg-amber-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {th}
                    </button>
                  ))}
              </div>
            </section>
          )}
        </aside>
      </main>

      <PauseModal
        open={paused}
        title="Your Snake & Ladder match is saved locally."
        onResume={() => setPaused(false)}
        onRestart={handleRestart}
        onSaveExit={() => {
          setPaused(false);
          onExit();
        }}
      />

      <ResultModal
        open={state.phase === 'finished'}
        title={`${winner.name} reached 100!`}
        subtitle="Final standings"
        rankings={rankings}
        coinsEarned={!winner.isAI && winner.id === state.players[0].id ? 120 : 35}
        xpEarned={!winner.isAI && winner.id === state.players[0].id ? 95 : 40}
        onPlayAgain={handleRestart}
        onHome={onExit}
      />
    </div>
  );
}
