import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Timer, Flame } from 'lucide-react';
import { audio } from '../../core/audio';
import { clearSavedMatch, saveMatchState } from '../../core/storage';
import type { BlockPuzzleMode, MatchRecord, PlayerSeatConfig } from '../../core/types';
import {
  canPlacePiece,
  createBlockPuzzleGame,
  getPieceBounds,
  GRID_SIZE,
  placeBlockPiece,
  startVersusPlayerTwo,
  type BlockPiece,
  type BlockPuzzleState,
} from './engine';
import { GameTopBar, PauseModal, ResultModal } from '../../components/DesignPrimitives';

function PieceShape({ piece, cellSize = 18 }: { piece: BlockPiece; cellSize?: number }) {
  const { rows, cols } = getPieceBounds(piece);
  const occupied = new Set(piece.cells.map(([r, c]) => `${r},${c}`));
  return (
    <div
      className="grid gap-[3px]"
      style={{
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
      }}
    >
      {Array.from({ length: rows * cols }, (_, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const filled = occupied.has(`${r},${c}`);
        return (
          <div
            key={idx}
            className="rounded-[5px]"
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: filled ? piece.color : 'transparent',
              boxShadow: filled ? 'inset 0 2px 0 rgba(255,255,255,0.28), 0 1px 2px rgba(0,0,0,0.2)' : 'none',
            }}
          />
        );
      })}
    </div>
  );
}

export function BlockPuzzleView({
  mode,
  seats,
  initialState,
  bestScore,
  soundEnabled,
  onToggleSound,
  onMatchFinished,
  onExit,
}: {
  mode: BlockPuzzleMode;
  seats: PlayerSeatConfig[];
  initialState?: BlockPuzzleState;
  bestScore: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMatchFinished: (record: MatchRecord) => void;
  onExit: () => void;
}) {
  const versusNames: [string, string] = [
    seats[0]?.name ?? 'Player 1',
    seats[1]?.name ?? 'Player 2',
  ];
  const [state, setState] = useState<BlockPuzzleState>(
    () => initialState ?? createBlockPuzzleGame(mode, versusNames),
  );
  const [selectedTrayIdx, setSelectedTrayIdx] = useState<number | null>(null);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);
  const [clearingSet, setClearingSet] = useState<Set<string>>(new Set());
  const [popup, setPopup] = useState<{ id: number; text: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState<{ idx: number; x: number; y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const recordedRef = useRef(false);

  // Auto-save
  useEffect(() => {
    if (state.gameOver) {
      clearSavedMatch('blockPuzzle');
      return;
    }
    saveMatchState<BlockPuzzleState>({
      gameId: 'blockPuzzle',
      savedAt: new Date().toISOString(),
      label: 'Block Puzzle',
      playersSummary:
        state.mode === 'versus'
          ? `${state.versusPlayerNames[0]} vs ${state.versusPlayerNames[1]}`
          : `${state.mode} · Score ${state.score}`,
      state,
    });
  }, [state]);

  // Timed mode countdown
  useEffect(() => {
    if (state.mode !== 'timed' || paused || state.gameOver) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.timeRemaining <= 1) {
          return { ...prev, timeRemaining: 0, gameOver: true };
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.mode, paused, state.gameOver]);

  // Record finished match
  useEffect(() => {
    if (!state.gameOver || recordedRef.current) return;
    recordedRef.current = true;
    const finalScore =
      state.mode === 'versus'
        ? Math.max(state.versusScores[0], state.versusScores[1])
        : state.score;
    const p1Won = state.mode === 'versus' ? state.versusScores[0] >= state.versusScores[1] : state.score >= 300;
    const coins = Math.max(30, Math.min(200, Math.floor(finalScore / 10) + (p1Won ? 50 : 20)));
    const xp = Math.max(35, Math.min(180, Math.floor(finalScore / 8)));
    audio.play(p1Won ? 'win' : 'lose');
    onMatchFinished({
      id: `bp_${Date.now()}`,
      gameId: 'blockPuzzle',
      playedAt: new Date().toISOString(),
      mode: state.mode.charAt(0).toUpperCase() + state.mode.slice(1),
      players:
        state.mode === 'versus'
          ? [
              {
                name: state.versusPlayerNames[0],
                isAI: false,
                score: state.versusScores[0],
                rank: state.versusScores[0] >= state.versusScores[1] ? 1 : 2,
                color: 'cobalt',
              },
              {
                name: state.versusPlayerNames[1],
                isAI: false,
                score: state.versusScores[1],
                rank: state.versusScores[1] > state.versusScores[0] ? 1 : 2,
                color: 'amber',
              },
            ]
          : [{ name: seats[0]?.name ?? 'Player 1', isAI: false, score: state.score, rank: 1, color: 'cobalt' }],
      winnerName:
        state.mode === 'versus'
          ? state.versusScores[0] >= state.versusScores[1]
            ? state.versusPlayerNames[0]
            : state.versusPlayerNames[1]
          : seats[0]?.name ?? 'Player 1',
      playerWon: p1Won,
      coinsEarned: coins,
      xpEarned: xp,
      score: finalScore,
    });
  }, [state, seats, onMatchFinished]);

  const tryPlace = (trayIdx: number, row: number, col: number) => {
    const res = placeBlockPiece(state, trayIdx, row, col);
    if (!res.valid) return;

    const clearCount = res.clearedRows.length + res.clearedCols.length;
    if (clearCount > 0) {
      audio.play('lineClear');
      const set = new Set<string>();
      res.clearedRows.forEach((r) => {
        for (let c = 0; c < GRID_SIZE; c++) set.add(`${r},${c}`);
      });
      res.clearedCols.forEach((c) => {
        for (let r = 0; r < GRID_SIZE; r++) set.add(`${r},${c}`);
      });
      setClearingSet(set);
      window.setTimeout(() => setClearingSet(new Set()), 280);
      setPopup({
        id: Date.now(),
        text: res.comboTriggered ? `+${res.pointsGained} · Combo ×${Math.min(4, res.state.combo)}!` : `+${res.pointsGained}`,
      });
      window.setTimeout(() => setPopup(null), 1000);
    } else {
      audio.play('blockPlace');
    }

    setState(res.state);
    setSelectedTrayIdx(null);
    setHoverCell(null);
  };

  // Global pointer listeners for drag-and-drop
  useEffect(() => {
    if (!dragging) return;
    const piece = state.tray[dragging.idx];

    const cellFromPoint = (clientX: number, clientY: number): { r: number; c: number } | null => {
      const el = boardRef.current;
      if (!el || !piece) return null;
      const rect = el.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      const bounds = getPieceBounds(piece);
      const cellW = rect.width / GRID_SIZE;
      const cellH = rect.height / GRID_SIZE;
      const rawC = Math.floor((clientX - rect.left) / cellW - (bounds.cols - 1) / 2);
      const rawR = Math.floor((clientY - rect.top) / cellH - (bounds.rows - 1) / 2);
      return {
        r: Math.max(0, Math.min(GRID_SIZE - 1, rawR)),
        c: Math.max(0, Math.min(GRID_SIZE - 1, rawC)),
      };
    };

    const onMove = (e: PointerEvent) => {
      setDragging((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : null));
      setHoverCell(cellFromPoint(e.clientX, e.clientY));
    };

    const onUp = (e: PointerEvent) => {
      const cell = cellFromPoint(e.clientX, e.clientY);
      if (cell) {
        tryPlace(dragging.idx, cell.r, cell.c);
      }
      setDragging(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  });

  const activeIdx = dragging?.idx ?? selectedTrayIdx;
  const activePiece = activeIdx !== null ? state.tray[activeIdx] : null;
  const previewSet = new Set<string>();
  let previewValid = false;
  if (activePiece && hoverCell) {
    previewValid = canPlacePiece(state.grid, activePiece, hoverCell.r, hoverCell.c);
    activePiece.cells.forEach(([dr, dc]) => {
      const r = hoverCell.r + dr;
      const c = hoverCell.c + dc;
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
        previewSet.add(`${r},${c}`);
      }
    });
  }

  const handleRestart = () => {
    recordedRef.current = false;
    setPaused(false);
    setSelectedTrayIdx(null);
    setState(createBlockPuzzleGame(mode, versusNames));
  };

  const displayBest = Math.max(bestScore, state.score);
  const mins = Math.floor(state.timeRemaining / 60);
  const secs = String(state.timeRemaining % 60).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F141C]">
      <GameTopBar
        title="Block Puzzle"
        subtitle={
          state.mode === 'versus'
            ? `${state.versusPlayerNames[state.versusActivePlayer]}'s Turn`
            : `${state.mode.charAt(0).toUpperCase() + state.mode.slice(1)} Mode · Level ${state.level}`
        }
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPause={() => setPaused(true)}
        onExit={onExit}
      />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-4 flex flex-col items-center gap-4">
        {/* Metrics strip */}
        <div className="w-full max-w-[440px] grid grid-cols-3 gap-3 bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-3.5 text-center">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Score</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {state.score.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {state.mode === 'timed' ? 'Time Left' : 'Best'}
            </p>
            <p className="text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 inline-flex items-center justify-center gap-1">
              {state.mode === 'timed' && <Timer className="w-4 h-4" />}
              {state.mode === 'timed' ? `${mins}:${secs}` : displayBest.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Lines / Combo</p>
            <p className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center gap-1">
              {state.combo >= 2 && <Flame className="w-4 h-4 text-orange-500" />}
              {state.linesCleared}
              {state.combo >= 2 ? ` ×${Math.min(4, state.combo)}` : ''}
            </p>
          </div>
        </div>

        {/* 8x8 Grid */}
        <div className="relative w-full max-w-[440px] aspect-square rounded-2xl p-2.5 bg-[#1B2432] shadow-xl border border-[#2C3A4F] select-none touch-none">
          <div
            ref={boardRef}
            className="grid grid-cols-8 grid-rows-8 gap-1.5 w-full h-full"
            onPointerLeave={() => !dragging && setHoverCell(null)}
          >
            {state.grid.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r},${c}`;
                const isPreview = previewSet.has(key);
                const isClearing = clearingSet.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`Grid cell row ${r + 1} column ${c + 1}${cell ? ' filled' : ' empty'}`}
                    onPointerEnter={() => !dragging && selectedTrayIdx !== null && setHoverCell({ r, c })}
                    onClick={() => {
                      if (selectedTrayIdx !== null) tryPlace(selectedTrayIdx, r, c);
                    }}
                    className={`rounded-lg transition-transform duration-100 ${
                      isClearing ? 'animate-line-clear' : ''
                    } ${activePiece && !cell ? 'cursor-pointer' : 'cursor-default'}`}
                    style={{
                      backgroundColor: cell
                        ? cell
                        : isPreview
                          ? previewValid
                            ? `${activePiece?.color}99`
                            : 'rgba(225,29,72,0.45)'
                          : '#263347',
                      boxShadow: cell
                        ? 'inset 0 2px 0 rgba(255,255,255,0.28), 0 2px 4px rgba(0,0,0,0.25)'
                        : 'inset 0 1px 2px rgba(0,0,0,0.25)',
                    }}
                  />
                );
              }),
            )}
          </div>

          {popup && (
            <div
              key={popup.id}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 animate-float-up px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-mono font-bold text-base shadow-lg whitespace-nowrap"
            >
              {popup.text}
            </div>
          )}
        </div>

        {/* Piece Tray */}
        <div className="w-full max-w-[440px]">
          <div className="grid grid-cols-3 gap-3">
            {state.tray.map((piece, idx) => {
              const selected = selectedTrayIdx === idx;
              return (
                <button
                  key={piece ? piece.id : `empty-${idx}`}
                  type="button"
                  disabled={!piece || state.versusPhase === 'handoff'}
                  aria-label={piece ? `Select block piece ${piece.name}` : 'Empty tray slot'}
                  onPointerDown={(e) => {
                    if (!piece) return;
                    setSelectedTrayIdx(idx);
                    if (e.pointerType === 'touch' || e.buttons === 1) {
                      setDragging({ idx, x: e.clientX, y: e.clientY });
                    }
                  }}
                  onClick={() => piece && setSelectedTrayIdx(selected ? null : idx)}
                  className={`min-h-[108px] rounded-2xl border flex items-center justify-center p-2 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default ${
                    selected
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 ring-2 ring-amber-500/40'
                      : 'border-slate-200 dark:border-[#263142] bg-white dark:bg-[#18202B] hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {piece ? <PieceShape piece={piece} cellSize={16} /> : null}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Drag a block onto the board, or tap a block then tap a cell.</span>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap ml-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </main>

      {/* Drag Ghost */}
      {dragging && state.tray[dragging.idx] && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-90 drop-shadow-2xl"
          style={{ left: dragging.x, top: dragging.y - 36 }}
        >
          <PieceShape piece={state.tray[dragging.idx]!} cellSize={28} />
        </div>
      )}

      {/* Local Pass-and-Play Handoff */}
      {state.mode === 'versus' && state.versusPhase === 'handoff' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Pass device to {state.versusPlayerNames[1]}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {state.versusPlayerNames[0]} finished with{' '}
              <span className="font-mono font-bold tabular-nums">{state.versusScores[0].toLocaleString()}</span> points.
            </p>
            <button
              type="button"
              onClick={() => setState((prev) => startVersusPlayerTwo(prev))}
              className="mt-5 w-full min-h-[48px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm cursor-pointer"
            >
              Start {state.versusPlayerNames[1]}'s Run
            </button>
          </div>
        </div>
      )}

      <PauseModal
        open={paused}
        title="Your Block Puzzle run is saved locally."
        onResume={() => setPaused(false)}
        onRestart={handleRestart}
        onSaveExit={() => {
          setPaused(false);
          onExit();
        }}
      />

      <ResultModal
        open={state.gameOver}
        title={
          state.mode === 'versus'
            ? `${state.versusScores[0] >= state.versusScores[1] ? state.versusPlayerNames[0] : state.versusPlayerNames[1]} wins!`
            : state.mode === 'timed'
              ? 'Time Up!'
              : 'No More Moves'
        }
        subtitle={state.mode === 'versus' ? 'Pass & Play score battle' : `Cleared ${state.linesCleared} lines`}
        rankings={
          state.mode === 'versus'
            ? [
                {
                  rank: 1,
                  name: state.versusScores[0] >= state.versusScores[1] ? state.versusPlayerNames[0] : state.versusPlayerNames[1],
                  metric: `${Math.max(state.versusScores[0], state.versusScores[1]).toLocaleString()} pts`,
                },
                {
                  rank: 2,
                  name: state.versusScores[0] < state.versusScores[1] ? state.versusPlayerNames[0] : state.versusPlayerNames[1],
                  metric: `${Math.min(state.versusScores[0], state.versusScores[1]).toLocaleString()} pts`,
                },
              ]
            : [{ rank: 1, name: seats[0]?.name ?? 'Player 1', metric: `${state.score.toLocaleString()} pts` }]
        }
        coinsEarned={Math.max(30, Math.min(200, Math.floor((state.mode === 'versus' ? Math.max(...state.versusScores) : state.score) / 10) + 40))}
        xpEarned={Math.max(35, Math.min(180, Math.floor((state.mode === 'versus' ? Math.max(...state.versusScores) : state.score) / 8)))}
        onPlayAgain={handleRestart}
        onHome={onExit}
      />
    </div>
  );
}
