import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { audio } from '../../core/audio';
import { PLAYER_COLORS } from '../../core/catalog';
import { clearSavedMatch, saveMatchState } from '../../core/storage';
import type { MatchRecord, PlayerColorId, PlayerSeatConfig } from '../../core/types';
import {
  applyLudoMove,
  applyLudoRoll,
  chooseLudoAIMove,
  computeLudoScore,
  createLudoGame,
  FINISH_PROGRESS,
  getTokenCoord,
  getValidTokenIndices,
  HOME_PATH,
  MAIN_TRACK,
  SAFE_TRACK_INDICES,
  START_INDEX,
  type LudoState,
} from './engine';
import {
  AnimatedDie,
  AvatarBadge,
  GameTopBar,
  PauseModal,
  ResultModal,
} from '../../components/DesignPrimitives';

const CELL = 40;
const BOARD_PX = 15 * CELL; // 600x600 SVG coordinate space

function StarIcon({ cx, cy, fill }: { cx: number; cy: number; fill: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 11 : 4.5;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} opacity="0.82" />;
}

export function LudoView({
  initialSeats,
  initialState,
  soundEnabled,
  onToggleSound,
  onMatchFinished,
  onExit,
}: {
  initialSeats: PlayerSeatConfig[];
  initialState?: LudoState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMatchFinished: (record: MatchRecord) => void;
  onExit: () => void;
}) {
  const [state, setState] = useState<LudoState>(() => initialState ?? createLudoGame(initialSeats));
  const [rolling, setRolling] = useState(false);
  const [paused, setPaused] = useState(false);
  const recordedRef = useRef(false);
  const aiTimerRef = useRef<number | null>(null);

  const activePlayer = state.players[state.activePlayerIndex];
  const validTokens = useMemo(
    () => (state.phase === 'move' && state.diceValue !== null ? getValidTokenIndices(activePlayer, state.diceValue) : []),
    [state.phase, state.diceValue, activePlayer],
  );

  // Auto-save active match
  useEffect(() => {
    if (state.phase === 'finished') {
      clearSavedMatch('ludo');
      return;
    }
    saveMatchState<LudoState>({
      gameId: 'ludo',
      savedAt: new Date().toISOString(),
      label: 'Ludo Match',
      playersSummary: state.players.map((p) => p.name).join(' vs '),
      state,
    });
  }, [state]);

  // Record finished match once
  useEffect(() => {
    if (state.phase !== 'finished' || recordedRef.current) return;
    recordedRef.current = true;
    const winnerId = state.rankings[0];
    const winner = state.players.find((p) => p.id === winnerId) ?? state.players[0];
    const playerWon = !winner.isAI && winner.id === state.players[0].id;
    const coins = playerWon ? 160 : 45;
    const xp = playerWon ? 120 : 50;
    audio.play(playerWon ? 'win' : 'lose');
    onMatchFinished({
      id: `ludo_${Date.now()}`,
      gameId: 'ludo',
      playedAt: new Date().toISOString(),
      mode: `${state.players.length}P Ludo`,
      players: state.players.map((p) => ({
        name: p.name,
        isAI: p.isAI,
        rank: p.finishedRank ?? state.players.length,
        score: computeLudoScore(p),
        color: p.color,
      })),
      winnerName: winner.name,
      playerWon,
      coinsEarned: coins,
      xpEarned: xp,
      score: computeLudoScore(state.players[0]),
    });
  }, [state, onMatchFinished]);

  const handleRoll = useCallback(() => {
    if (rolling || paused || state.phase !== 'roll') return;
    setRolling(true);
    audio.play('dice');
    window.setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      setRolling(false);
      setState((prev) => applyLudoRoll(prev, value));
    }, 360);
  }, [rolling, paused, state.phase]);

  const handleMoveToken = useCallback(
    (tokenIdx: number) => {
      if (rolling || paused || state.phase !== 'move') return;
      if (!validTokens.includes(tokenIdx)) return;
      const out = applyLudoMove(state, tokenIdx);
      if (out.captured) audio.play('capture');
      else if (out.finishedToken) audio.play('coin');
      else audio.play('step');
      setState(out.state);
    },
    [rolling, paused, state, validTokens],
  );

  // Automatic AI turns
  useEffect(() => {
    if (paused || rolling || state.phase === 'finished') return;
    if (!activePlayer.isAI) return;

    if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    aiTimerRef.current = window.setTimeout(() => {
      if (state.phase === 'roll') {
        handleRoll();
      } else if (state.phase === 'move' && state.diceValue !== null) {
        const chosen = chooseLudoAIMove(state, state.diceValue, activePlayer.difficulty);
        handleMoveToken(chosen);
      }
    }, state.phase === 'roll' ? 680 : 520);

    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, [activePlayer, state.phase, state.diceValue, paused, rolling, handleRoll, handleMoveToken]);

  const handleRestart = () => {
    recordedRef.current = false;
    setPaused(false);
    setState(createLudoGame(initialSeats));
  };

  // Group tokens occupying the exact same visual coordinate so stacked tokens offset cleanly
  const renderedTokens = useMemo(() => {
    const items: {
      playerId: string;
      playerIdx: number;
      color: PlayerColorId;
      tokenIdx: number;
      progress: number;
      x: number;
      y: number;
      key: string;
      selectable: boolean;
    }[] = [];

    state.players.forEach((p, pIdx) => {
      p.tokens.forEach((prog, tIdx) => {
        if (prog === FINISH_PROGRESS) return;
        const coord = getTokenCoord(p.color, prog, tIdx);
        const key = `${coord.r.toFixed(1)},${coord.c.toFixed(1)}`;
        items.push({
          playerId: p.id,
          playerIdx: pIdx,
          color: p.color,
          tokenIdx: tIdx,
          progress: prog,
          x: (coord.c + 0.5) * CELL,
          y: (coord.r + 0.5) * CELL,
          key,
          selectable:
            state.phase === 'move' &&
            !activePlayer.isAI &&
            pIdx === state.activePlayerIndex &&
            validTokens.includes(tIdx),
        });
      });
    });

    const buckets = new Map<string, typeof items>();
    items.forEach((it) => {
      const arr = buckets.get(it.key) ?? [];
      arr.push(it);
      buckets.set(it.key, arr);
    });

    return Array.from(buckets.values()).flatMap((group) => {
      if (group.length === 1) return group;
      return group.map((it, i) => {
        const angle = (Math.PI * 2 * i) / group.length;
        const offset = 8.5;
        return {
          ...it,
          x: it.x + Math.cos(angle) * offset,
          y: it.y + Math.sin(angle) * offset,
        };
      });
    });
  }, [state.players, state.phase, state.activePlayerIndex, activePlayer.isAI, validTokens]);

  const rankings = state.rankings.map((id, i) => {
    const p = state.players.find((pl) => pl.id === id)!;
    return {
      rank: i + 1,
      name: p.name,
      color: p.color,
      metric: `${computeLudoScore(p)} pts · ${p.captures} caps`,
    };
  });

  const winner = state.players.find((p) => p.id === state.rankings[0]) ?? state.players[0];

  const yardDefs: { color: PlayerColorId; x: number; y: number }[] = [
    { color: 'crimson', x: 0, y: 0 },
    { color: 'emerald', x: 9 * CELL, y: 0 },
    { color: 'cobalt', x: 0, y: 9 * CELL },
    { color: 'amber', x: 9 * CELL, y: 9 * CELL },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F141C]">
      <GameTopBar
        title="Ludo"
        subtitle={`Turn ${state.turnCount} · ${state.players.length} Players`}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPause={() => setPaused(true)}
        onExit={onExit}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Board Column */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[560px] aspect-square rounded-2xl overflow-hidden shadow-lg border-[6px] border-[#4A3222] bg-[#FAF6EE]">
            <svg viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`} className="w-full h-full block select-none" role="img" aria-label="Ludo game board">
              {/* Background */}
              <rect width={BOARD_PX} height={BOARD_PX} fill="#FAF6EE" />

              {/* Four Yards */}
              {yardDefs.map(({ color, x, y }) => {
                const theme = PLAYER_COLORS[color];
                return (
                  <g key={color}>
                    <rect x={x} y={y} width={6 * CELL} height={6 * CELL} fill={theme.hex} />
                    <rect
                      x={x + CELL * 0.85}
                      y={y + CELL * 0.85}
                      width={4.3 * CELL}
                      height={4.3 * CELL}
                      rx={18}
                      fill="#FAF6EE"
                      stroke={theme.darkHex}
                      strokeWidth="2"
                      opacity="0.96"
                    />
                    {/* 4 empty bay circles */}
                    {[
                      [1.7, 1.7],
                      [1.7, 3.3],
                      [3.3, 1.7],
                      [3.3, 3.3],
                    ].map(([dr, dc], bi) => (
                      <circle
                        key={bi}
                        cx={x + (dc + 0.5) * CELL}
                        cy={y + (dr + 0.5) * CELL}
                        r={19}
                        fill={theme.lightHex}
                        stroke={theme.hex}
                        strokeWidth="2.5"
                      />
                    ))}
                  </g>
                );
              })}

              {/* Main Track Cells */}
              {MAIN_TRACK.map((coord, idx) => {
                const isStartColor = (Object.entries(START_INDEX) as [PlayerColorId, number][]).find(
                  ([, sIdx]) => sIdx === idx,
                )?.[0];
                const isSafe = SAFE_TRACK_INDICES.has(idx);
                const fill = isStartColor ? PLAYER_COLORS[isStartColor].lightHex : '#FFFDF8';
                return (
                  <g key={idx}>
                    <rect
                      x={coord.c * CELL}
                      y={coord.r * CELL}
                      width={CELL}
                      height={CELL}
                      fill={fill}
                      stroke="#D6CEBD"
                      strokeWidth="1.2"
                    />
                    {isSafe && (
                      <StarIcon
                        cx={(coord.c + 0.5) * CELL}
                        cy={(coord.r + 0.5) * CELL}
                        fill={isStartColor ? PLAYER_COLORS[isStartColor].hex : '#B45309'}
                      />
                    )}
                  </g>
                );
              })}

              {/* Home Columns */}
              {(Object.entries(HOME_PATH) as [PlayerColorId, typeof MAIN_TRACK][]).map(([color, coords]) =>
                coords.slice(0, 5).map((coord, idx) => (
                  <rect
                    key={`${color}-${idx}`}
                    x={coord.c * CELL}
                    y={coord.r * CELL}
                    width={CELL}
                    height={CELL}
                    fill={PLAYER_COLORS[color].hex}
                    opacity="0.88"
                    stroke="#FAF6EE"
                    strokeWidth="1.4"
                  />
                )),
              )}

              {/* Center Finish Triangles */}
              <g>
                <polygon points={`${6 * CELL},${6 * CELL} ${6 * CELL},${9 * CELL} ${7.5 * CELL},${7.5 * CELL}`} fill={PLAYER_COLORS.crimson.hex} />
                <polygon points={`${6 * CELL},${6 * CELL} ${9 * CELL},${6 * CELL} ${7.5 * CELL},${7.5 * CELL}`} fill={PLAYER_COLORS.emerald.hex} />
                <polygon points={`${9 * CELL},${6 * CELL} ${9 * CELL},${9 * CELL} ${7.5 * CELL},${7.5 * CELL}`} fill={PLAYER_COLORS.amber.hex} />
                <polygon points={`${6 * CELL},${9 * CELL} ${9 * CELL},${9 * CELL} ${7.5 * CELL},${7.5 * CELL}`} fill={PLAYER_COLORS.cobalt.hex} />
                <circle cx={7.5 * CELL} cy={7.5 * CELL} r={14} fill="#FFFDF8" />
                <StarIcon cx={7.5 * CELL} cy={7.5 * CELL} fill="#D97706" />
              </g>

              {/* Tokens */}
              {renderedTokens.map((tok) => {
                const theme = PLAYER_COLORS[tok.color];
                return (
                  <g
                    key={`${tok.playerId}-${tok.tokenIdx}`}
                    transform={`translate(${tok.x}, ${tok.y})`}
                    onClick={() => tok.selectable && handleMoveToken(tok.tokenIdx)}
                    style={{
                      cursor: tok.selectable ? 'pointer' : 'default',
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    role={tok.selectable ? 'button' : undefined}
                    aria-label={tok.selectable ? `Move ${activePlayer.name} token ${tok.tokenIdx + 1}` : undefined}
                  >
                    {tok.selectable && (
                      <circle r="19" fill="none" stroke="#111827" strokeWidth="3" strokeDasharray="5 3">
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0"
                          to="360"
                          dur="3s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    <circle cy="2.5" r="14" fill="rgba(0,0,0,0.28)" />
                    <circle r="14" fill={theme.hex} stroke="#FFFFFF" strokeWidth="2.8" />
                    <circle cy="-5" r="6" fill="#FFFFFF" opacity="0.16" />
                    <text
                      y="4.5"
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="700"
                      fill="#FFFFFF"
                      style={{ pointerEvents: 'none' }}
                    >
                      {tok.tokenIdx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Control & Player Info Column */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Active Turn & Dice */}
          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarBadge avatarId={activePlayer.avatarId} size="lg" ringColor={activePlayer.color} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Active Turn · {activePlayer.isAI ? `AI (${activePlayer.difficulty})` : 'Your Turn'}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    {activePlayer.name}
                  </h2>
                </div>
              </div>
              <AnimatedDie
                value={state.diceValue}
                rolling={rolling}
                size={60}
                disabled={rolling || activePlayer.isAI || state.phase !== 'roll'}
                onClick={handleRoll}
                label={`Roll dice for ${activePlayer.name}`}
              />
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 min-h-[20px]">{state.lastEvent}</p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleRoll}
                disabled={rolling || activePlayer.isAI || state.phase !== 'roll'}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Dices className="w-4 h-4" />
                {rolling ? 'Rolling...' : state.phase === 'move' ? 'Pick a Token' : 'Roll Dice'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart Ludo match"
                className="inline-flex items-center justify-center w-12 min-h-[48px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Accessible Quick Token Buttons when moving */}
            {state.phase === 'move' && !activePlayer.isAI && validTokens.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#263142]">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Tap a glowing token on the board or pick below:
                </p>
                <div className="flex flex-wrap gap-2">
                  {validTokens.map((ti) => {
                    const prog = activePlayer.tokens[ti];
                    return (
                      <button
                        key={ti}
                        type="button"
                        onClick={() => handleMoveToken(ti)}
                        className="px-3.5 min-h-[42px] rounded-xl text-xs font-semibold text-white cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                        style={{ backgroundColor: PLAYER_COLORS[activePlayer.color].hex }}
                      >
                        Token {ti + 1} ({prog === -1 ? 'Exit yard' : `→ ${prog + (state.diceValue ?? 0)}`})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Players Scoreboard */}
          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Players & Remaining Tokens</h3>
            <div className="divide-y divide-slate-100 dark:divide-[#263142]">
              {state.players.map((p, idx) => {
                const finishedCount = p.tokens.filter((t) => t === FINISH_PROGRESS).length;
                const yardCount = p.tokens.filter((t) => t === -1).length;
                const active = idx === state.activePlayerIndex && state.phase !== 'finished';
                return (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: PLAYER_COLORS[p.color].hex }}
                        aria-hidden="true"
                      />
                      <span className={`text-sm truncate ${active ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                        {p.name} {p.isAI ? '(AI)' : ''}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {finishedCount}/4 home · {yardCount} yard · {p.captures} cap
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </main>

      <PauseModal
        open={paused}
        title="Your Ludo progress is saved automatically."
        onResume={() => setPaused(false)}
        onRestart={handleRestart}
        onSaveExit={() => {
          setPaused(false);
          onExit();
        }}
      />

      <ResultModal
        open={state.phase === 'finished'}
        title={`${winner.name} wins!`}
        subtitle="Final Ludo rankings"
        rankings={rankings}
        coinsEarned={!winner.isAI && winner.id === state.players[0].id ? 160 : 45}
        xpEarned={!winner.isAI && winner.id === state.players[0].id ? 120 : 50}
        onPlayAgain={handleRestart}
        onHome={onExit}
      />
    </div>
  );
}
