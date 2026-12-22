import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Dices,
  Film,
  Factory,
  Landmark,
  Repeat2,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Utensils,
  Cpu,
  X,
} from 'lucide-react';
import { audio } from '../../core/audio';
import { PLAYER_COLORS } from '../../core/catalog';
import { clearSavedMatch, saveMatchState } from '../../core/storage';
import type { MatchRecord, PlayerSeatConfig, TycoonVictoryMode } from '../../core/types';
import {
  buyPendingProperty,
  CATEGORY_LABELS,
  createTycoonGame,
  decideTycoonAIAction,
  executeTrade,
  getPlayerNetWorth,
  getPropertyRent,
  repayTycoonLoan,
  rollTycoonDice,
  skipTycoonDecision,
  takeTycoonLoan,
  TYCOON_BOARD,
  UPGRADE_LABELS,
  upgradePendingProperty,
  type BusinessCategory,
  type TycoonState,
} from './engine';
import {
  AnimatedDie,
  AvatarBadge,
  GameTopBar,
  PauseModal,
  ResultModal,
} from '../../components/DesignPrimitives';

// Map 24 tiles around a 7x7 perimeter grid (rows 0..6, cols 0..6)
function tileToGrid(index: number): { row: number; col: number } {
  if (index <= 6) return { row: 7, col: 7 - index }; // bottom row right->left
  if (index <= 12) return { row: 7 - (index - 6), col: 1 }; // left col bottom->top
  if (index <= 18) return { row: 1, col: 1 + (index - 12) }; // top row left->right
  return { row: 1 + (index - 18), col: 7 }; // right col top->bottom
}

function BusinessIcon({ category, className = 'w-3.5 h-3.5' }: { category?: BusinessCategory; className?: string }) {
  switch (category) {
    case 'restaurant': return <Utensils className={className} />;
    case 'supermarket': return <ShoppingCart className={className} />;
    case 'hotel': return <Building2 className={className} />;
    case 'mall': return <ShoppingBag className={className} />;
    case 'factory': return <Factory className={className} />;
    case 'tech': return <Cpu className={className} />;
    case 'entertainment': return <Film className={className} />;
    default: return <Store className={className} />;
  }
}

export function BusinessTycoonView({
  initialSeats,
  victoryMode,
  initialState,
  soundEnabled,
  onToggleSound,
  onMatchFinished,
  onExit,
}: {
  initialSeats: PlayerSeatConfig[];
  victoryMode: TycoonVictoryMode;
  initialState?: TycoonState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMatchFinished: (record: MatchRecord) => void;
  onExit: () => void;
}) {
  const [state, setState] = useState<TycoonState>(
    () => initialState ?? createTycoonGame(initialSeats, victoryMode),
  );
  const [rolling, setRolling] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showTrade, setShowTrade] = useState(false);
  const [tradeTileIdx, setTradeTileIdx] = useState<number | null>(null);
  const [tradeOfferCash, setTradeOfferCash] = useState<number>(200);
  const [showLoan, setShowLoan] = useState(false);
  const [inspectTile, setInspectTile] = useState<number | null>(null);
  const recordedRef = useRef(false);

  const activePlayer = state.players[state.activePlayerIndex];
  const pendingTile = state.pendingTileIndex !== null ? TYCOON_BOARD[state.pendingTileIndex] : null;
  const pendingOwned = state.pendingTileIndex !== null ? state.properties[state.pendingTileIndex] : undefined;

  useEffect(() => {
    if (state.phase === 'finished') {
      clearSavedMatch('businessTycoon');
      return;
    }
    saveMatchState<TycoonState>({
      gameId: 'businessTycoon',
      savedAt: new Date().toISOString(),
      label: 'Business Tycoon',
      playersSummary: state.players.map((p) => p.name).join(' vs '),
      state,
    });
  }, [state]);

  const leaderboard = useMemo(
    () =>
      [...state.players]
        .map((p) => ({ player: p, netWorth: getPlayerNetWorth(state, p.id) }))
        .sort((a, b) => b.netWorth - a.netWorth),
    [state],
  );

  useEffect(() => {
    if (state.phase !== 'finished' || recordedRef.current) return;
    recordedRef.current = true;
    const winner = leaderboard[0].player;
    const playerWon = !winner.isAI && winner.id === state.players[0].id;
    const coins = playerWon ? 220 : 60;
    const xp = playerWon ? 160 : 65;
    audio.play(playerWon ? 'win' : 'lose');
    onMatchFinished({
      id: `tycoon_${Date.now()}`,
      gameId: 'businessTycoon',
      playedAt: new Date().toISOString(),
      mode: `${state.players.length}P ${state.victoryMode}`,
      players: leaderboard.map((entry, i) => ({
        name: entry.player.name,
        isAI: entry.player.isAI,
        rank: i + 1,
        score: entry.netWorth,
        color: entry.player.color,
      })),
      winnerName: winner.name,
      playerWon,
      coinsEarned: coins,
      xpEarned: xp,
      score: getPlayerNetWorth(state, state.players[0].id),
    });
  }, [state, leaderboard, onMatchFinished]);

  const handleRoll = useCallback(() => {
    if (rolling || paused || state.phase !== 'roll') return;
    setRolling(true);
    audio.play('dice');
    window.setTimeout(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      setRolling(false);
      setState((prev) => {
        const next = rollTycoonDice(prev, d1, d2);
        return next;
      });
      audio.play('step');
    }, 380);
  }, [rolling, paused, state.phase]);

  // Automatic AI turns
  useEffect(() => {
    if (paused || rolling || state.phase === 'finished' || !activePlayer.isAI) return;
    const timer = window.setTimeout(() => {
      if (state.phase === 'roll') {
        handleRoll();
      } else if (state.phase === 'decision') {
        const act = decideTycoonAIAction(state);
        if (act === 'buy') {
          audio.play('coin');
          setState((prev) => buyPendingProperty(prev));
        } else if (act === 'upgrade') {
          audio.play('upgrade');
          setState((prev) => upgradePendingProperty(prev));
        } else {
          setState((prev) => skipTycoonDecision(prev));
        }
      }
    }, 760);
    return () => window.clearTimeout(timer);
  }, [activePlayer, state, paused, rolling, handleRoll]);

  const rivalProperties = useMemo(
    () =>
      Object.values(state.properties).filter((prop) => prop.ownerId !== activePlayer.id),
    [state.properties, activePlayer.id],
  );

  const handleRestart = () => {
    recordedRef.current = false;
    setPaused(false);
    setState(createTycoonGame(initialSeats, victoryMode));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F141C]">
      <GameTopBar
        title="Business Tycoon"
        subtitle={`Round ${state.round}${state.victoryMode === 'rounds' ? `/${state.maxRounds}` : ''} · ${
          state.victoryMode === 'netWorth' ? `Target $${state.targetNetWorth.toLocaleString()}` : state.victoryMode
        }`}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPause={() => setPaused(true)}
        onExit={onExit}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Perimeter Board */}
        <div className="xl:col-span-8 flex justify-center">
          <div className="w-full max-w-[700px] aspect-square grid grid-cols-7 grid-rows-7 gap-1 p-2 rounded-2xl bg-[#113D2E] shadow-xl border-4 border-[#3E2723]">
            {TYCOON_BOARD.map((tile) => {
              const { row, col } = tileToGrid(tile.index);
              const owned = state.properties[tile.index];
              const owner = owned ? state.players.find((p) => p.id === owned.ownerId) : null;
              const occupants = state.players.filter((p) => !p.bankrupt && p.position === tile.index);
              return (
                <button
                  key={tile.index}
                  type="button"
                  onClick={() => setInspectTile(tile.index)}
                  style={{ gridRow: row, gridColumn: col }}
                  aria-label={`${tile.name}${owner ? ` owned by ${owner.name}` : ''}`}
                  className="relative flex flex-col justify-between p-1 sm:p-1.5 rounded-lg bg-[#F9F6EE] text-[#111827] border border-[#D4CEBD] hover:ring-2 hover:ring-amber-400 transition-shadow cursor-pointer overflow-hidden text-left"
                >
                  {/* Category / Owner stripe */}
                  <div
                    className="h-2 sm:h-2.5 w-full rounded-sm flex items-center justify-end px-0.5 gap-0.5"
                    style={{ backgroundColor: tile.color }}
                  >
                    {owned && owned.level > 0 && (
                      <span className="text-[7px] font-bold text-white leading-none">
                        {'★'.repeat(owned.level)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col items-center justify-center flex-1 min-h-0 px-0.5">
                    {tile.kind === 'business' ? (
                      <BusinessIcon category={tile.category} className="w-3 h-3 sm:w-4 sm:h-4 text-slate-700 shrink-0" />
                    ) : tile.kind === 'market' ? (
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-indigo-600" />
                    ) : tile.kind === 'bonus' ? (
                      <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-teal-600" />
                    ) : (
                      <Landmark className="w-3 h-3 sm:w-4 sm:h-4 text-slate-700" />
                    )}
                    <span className="text-[8px] sm:text-[10px] font-semibold leading-tight text-center line-clamp-2 mt-0.5">
                      {tile.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-0.5 w-full">
                    {tile.price ? (
                      <span className="text-[8px] sm:text-[9px] font-mono font-bold tabular-nums text-slate-700">
                        ${tile.price}
                      </span>
                    ) : (
                      <span className="text-[7px] sm:text-[8px] uppercase font-medium text-slate-500">
                        {tile.kind}
                      </span>
                    )}
                    {owner && (
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white shrink-0"
                        style={{ backgroundColor: PLAYER_COLORS[owner.color].hex }}
                        title={owner.name}
                      />
                    )}
                  </div>

                  {/* Player tokens standing on tile */}
                  {occupants.length > 0 && (
                    <div className="absolute top-3.5 right-1 pointer-events-none flex flex-wrap justify-end gap-0.5 max-w-[90%]">
                      {occupants.map((pl) => (
                        <span
                          key={pl.id}
                          className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full border-[1.5px] border-white shadow-sm text-[8px] font-bold text-white flex items-center justify-center animate-token-pop"
                          style={{ backgroundColor: PLAYER_COLORS[pl.color].hex }}
                        >
                          {pl.name.charAt(0).toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}

            {/* Central Courtyard Financial Dashboard */}
            <div
              className="rounded-xl bg-[#0D2E23] text-white p-3 sm:p-5 flex flex-col justify-between items-center text-center border border-[#1E5642]"
              style={{ gridRow: '2 / 7', gridColumn: '2 / 7' }}
            >
              <div className="flex flex-col items-center">
                <span className="text-[11px] font-medium text-emerald-300/90">
                  {activePlayer.isAI ? `AI Turn (${activePlayer.difficulty})` : 'Active Turn'}
                </span>
                <div className="mt-1.5 flex items-center gap-2">
                  <AvatarBadge avatarId={activePlayer.avatarId} size="sm" ringColor={activePlayer.color} />
                  <span className="text-base sm:text-xl font-bold truncate max-w-[160px]">{activePlayer.name}</span>
                </div>
                <p className="mt-1 font-mono text-sm sm:text-base font-bold tabular-nums text-amber-300">
                  ${activePlayer.cash.toLocaleString()} cash
                  {activePlayer.loan > 0 ? ` · -$${activePlayer.loan} loan` : ''}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 my-2">
                <AnimatedDie value={state.diceValues?.[0] ?? 1} rolling={rolling} size={46} />
                <AnimatedDie value={state.diceValues?.[1] ?? 1} rolling={rolling} size={46} />
              </div>

              <p className="text-xs sm:text-sm text-emerald-100/90 line-clamp-2 max-w-[280px]">
                {state.lastEvent}
              </p>

              <div className="w-full max-w-[260px] flex flex-col gap-2 mt-2">
                {state.phase === 'roll' && (
                  <button
                    type="button"
                    disabled={rolling || activePlayer.isAI}
                    onClick={handleRoll}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-emerald-900 disabled:text-emerald-300/60 text-slate-950 font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Dices className="w-4 h-4" />
                    {rolling ? 'Rolling...' : 'Roll Dice'}
                  </button>
                )}

                {state.phase === 'decision' && !activePlayer.isAI && pendingTile && (
                  <div className="bg-white/10 rounded-xl p-2.5 text-left space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white truncate">{pendingTile.name}</span>
                      <span className="font-mono text-amber-300">
                        {pendingOwned ? `Upgrade $${pendingTile.upgradeCost}` : `Buy $${pendingTile.price}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={
                          pendingOwned
                            ? activePlayer.cash < (pendingTile.upgradeCost ?? 0)
                            : activePlayer.cash < (pendingTile.price ?? 0)
                        }
                        onClick={() => {
                          if (pendingOwned) {
                            audio.play('upgrade');
                            setState((prev) => upgradePendingProperty(prev));
                          } else {
                            audio.play('coin');
                            setState((prev) => buyPendingProperty(prev));
                          }
                        }}
                        className="min-h-[38px] rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        {pendingOwned ? 'Upgrade' : 'Buy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setState((prev) => skipTycoonDecision(prev))}
                        className="min-h-[38px] rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                      >
                        Skip
                      </button>
                    </div>
                  </div>
                )}

                {!activePlayer.isAI && state.phase !== 'finished' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowLoan(true)}
                      className="inline-flex items-center justify-center gap-1 min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      Bank Loan
                    </button>
                    <button
                      type="button"
                      disabled={rivalProperties.length === 0}
                      onClick={() => {
                        if (rivalProperties[0]) {
                          setTradeTileIdx(rivalProperties[0].tileIndex);
                          setTradeOfferCash((TYCOON_BOARD[rivalProperties[0].tileIndex].price ?? 150) + 40);
                          setShowTrade(true);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1 min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-medium cursor-pointer"
                    >
                      <Repeat2 className="w-3.5 h-3.5" />
                      Trade
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Financial Dashboard */}
        <aside className="xl:col-span-4 space-y-4">
          {/* Wealth Leaderboard */}
          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Wealth Leaderboard</h2>
            <div className="divide-y divide-slate-100 dark:divide-[#263142]">
              {leaderboard.map(({ player, netWorth }, idx) => {
                const count = Object.values(state.properties).filter((pr) => pr.ownerId === player.id).length;
                return (
                  <div key={player.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-slate-400 w-5">#{idx + 1}</span>
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: PLAYER_COLORS[player.color].hex }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {player.name} {player.bankrupt ? '(Out)' : player.isAI ? '(AI)' : ''}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          Cash ${player.cash.toLocaleString()} · {count} biz
                          {player.loan > 0 ? ` · Loan $${player.loan}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                      ${netWorth.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Activity Ledger */}
          <section className="rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Transaction Ledger</h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {state.logs.map((entry) => (
                <div key={entry.id} className="flex items-start justify-between gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 leading-snug">{entry.text}</span>
                  {entry.delta !== undefined && (
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${
                        entry.delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {entry.delta >= 0 ? '+' : ''}${entry.delta}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </main>

      {/* Inspect Property Card Modal */}
      {inspectTile !== null && (() => {
        const tile = TYCOON_BOARD[inspectTile];
        const prop = state.properties[inspectTile];
        const owner = prop ? state.players.find((p) => p.id === prop.ownerId) : null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-xs rounded-2xl overflow-hidden bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] shadow-xl">
              <div className="p-4 text-white flex items-center justify-between" style={{ backgroundColor: tile.color }}>
                <div>
                  <p className="text-xs opacity-90">{tile.category ? CATEGORY_LABELS[tile.category] : tile.kind.toUpperCase()}</p>
                  <h3 className="text-lg font-bold">{tile.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectTile(null)}
                  aria-label="Close property card"
                  className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2 text-sm">
                {tile.kind === 'business' ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Purchase Price</span>
                      <span className="font-mono font-bold tabular-nums">${tile.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Upgrade Cost</span>
                      <span className="font-mono font-bold tabular-nums">${tile.upgradeCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Current Rent</span>
                      <span className="font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        ${prop ? getPropertyRent(state, inspectTile) : tile.baseRent}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Status</span>
                      <span className="font-semibold">
                        {owner ? `${owner.name} · ${UPGRADE_LABELS[prop.level]}` : 'Available'}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-600 dark:text-slate-300 text-xs">
                    {tile.kind === 'start' && 'Pass or land here to collect $250 operating salary.'}
                    {tile.kind === 'tax' && 'Pay municipal business taxes when landing here.'}
                    {tile.kind === 'bonus' && 'Receive a $220 investor expansion grant.'}
                    {tile.kind === 'market' && 'Draw a random market boom or expense event.'}
                    {tile.kind === 'chamber' && 'Collect $120 networking bonus at the Trade Summit.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Bank Loan Modal */}
      {showLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Bank Financing</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Borrow up to $1,200 (5% interest per round). Current debt:{' '}
              <span className="font-mono font-bold text-rose-600">${activePlayer.loan}</span>
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={activePlayer.loan + 400 > 1200}
                onClick={() => {
                  audio.play('coin');
                  setState((prev) => takeTycoonLoan(prev, activePlayer.id, 400));
                  setShowLoan(false);
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
              >
                Borrow $400
              </button>
              <button
                type="button"
                disabled={activePlayer.loan <= 0 || activePlayer.cash <= 0}
                onClick={() => {
                  audio.play('click');
                  setState((prev) => repayTycoonLoan(prev, activePlayer.id, 400));
                  setShowLoan(false);
                }}
                className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
              >
                Repay $400
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowLoan(false)}
              className="mt-3 w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Trade Offer Modal */}
      {showTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Propose Property Trade</h2>
            <div>
              <label htmlFor="trade-tile-select" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Select Rival Business
              </label>
              <select
                id="trade-tile-select"
                value={tradeTileIdx ?? ''}
                onChange={(e) => setTradeTileIdx(Number(e.target.value))}
                className="w-full px-3 min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#121822] border border-slate-200 dark:border-[#2D3A4D] text-sm"
              >
                {rivalProperties.map((prop) => {
                  const t = TYCOON_BOARD[prop.tileIndex];
                  const owner = state.players.find((pl) => pl.id === prop.ownerId);
                  return (
                    <option key={prop.tileIndex} value={prop.tileIndex}>
                      {t.name} ({owner?.name} · Lv {prop.level})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label htmlFor="trade-cash-input" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Cash Offer (Available: ${activePlayer.cash})
              </label>
              <input
                id="trade-cash-input"
                type="number"
                min={50}
                max={activePlayer.cash}
                step={20}
                value={tradeOfferCash}
                onChange={(e) => setTradeOfferCash(Number(e.target.value))}
                className="w-full px-3 min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#121822] border border-slate-200 dark:border-[#2D3A4D] font-mono text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowTrade(false)}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={tradeTileIdx === null || tradeOfferCash > activePlayer.cash}
                onClick={() => {
                  if (tradeTileIdx === null) return;
                  const prop = state.properties[tradeTileIdx];
                  if (!prop) return;
                  const res = executeTrade(state, {
                    fromPlayerId: activePlayer.id,
                    toPlayerId: prop.ownerId,
                    tileIndex: tradeTileIdx,
                    cashOffer: tradeOfferCash,
                  });
                  audio.play(res.accepted ? 'coin' : 'click');
                  setState(res.state);
                  setShowTrade(false);
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
              >
                Send Offer
              </button>
            </div>
          </div>
        </div>
      )}

      <PauseModal
        open={paused}
        title="Your Business Tycoon empire is saved locally."
        onResume={() => setPaused(false)}
        onRestart={handleRestart}
        onSaveExit={() => {
          setPaused(false);
          onExit();
        }}
      />

      <ResultModal
        open={state.phase === 'finished'}
        title={`${leaderboard[0]?.player.name} wins!`}
        subtitle="Final Business Empire Net Worth"
        rankings={leaderboard.map((e, i) => ({
          rank: i + 1,
          name: e.player.name,
          color: e.player.color,
          metric: `$${e.netWorth.toLocaleString()}`,
        }))}
        coinsEarned={!leaderboard[0]?.player.isAI && leaderboard[0]?.player.id === state.players[0].id ? 220 : 60}
        xpEarned={!leaderboard[0]?.player.isAI && leaderboard[0]?.player.id === state.players[0].id ? 160 : 65}
        onPlayAgain={handleRestart}
        onHome={onExit}
      />
    </div>
  );
}
