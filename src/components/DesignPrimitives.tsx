import React, { useState } from 'react';
import { Download, Pause, Play, RotateCcw, Home, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { AVATAR_LIST } from '../core/catalog';
import { usePWAInstall } from '../core/pwa';
import type { PlayerColorId } from '../core/types';
import { PLAYER_COLORS } from '../core/catalog';

export function ParlorLogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="16" fill="#0F141C" />
      <rect x="11" y="11" width="19" height="19" rx="5" fill="#E11D48" />
      <rect x="34" y="11" width="19" height="19" rx="5" fill="#059669" />
      <rect x="11" y="34" width="19" height="19" rx="5" fill="#D97706" />
      <rect x="34" y="34" width="19" height="19" rx="5" fill="#2563EB" />
      <rect x="23" y="23" width="18" height="18" rx="4.5" fill="#F8FAFC" stroke="#0F141C" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="2.2" fill="#0F141C" />
    </svg>
  );
}

export function GameArtwork({
  src,
  alt,
  accentHex,
  className = '',
}: {
  src: string;
  alt: string;
  accentHex: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-800 text-white ${className}`}
        style={{ background: `radial-gradient(circle at 30% 20%, ${accentHex}66, #111827 75%)` }}
      >
        <ParlorLogoMark size={48} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function AvatarBadge({
  avatarId,
  size = 'md',
  ringColor,
}: {
  avatarId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ringColor?: PlayerColorId;
}) {
  const def = AVATAR_LIST.find((a) => a.id === avatarId) ?? AVATAR_LIST[0];
  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-sm'
      : size === 'lg'
        ? 'w-12 h-12 text-xl'
        : size === 'xl'
          ? 'w-16 h-16 text-3xl'
          : 'w-10 h-10 text-base';
  const ring = ringColor ? `ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#18202B] ${PLAYER_COLORS[ringColor].ringClass}` : '';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-xl font-semibold shrink-0 select-none ${dims} ${ring}`}
      style={{ backgroundColor: def.bg, color: def.fg }}
    >
      {def.symbol}
    </span>
  );
}

const PIP_LAYOUTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

export function AnimatedDie({
  value,
  rolling = false,
  size = 56,
  onClick,
  disabled = false,
  label = 'Roll die',
}: {
  value: number | null;
  rolling?: boolean;
  size?: number;
  onClick?: () => void;
  disabled?: boolean;
  label?: string;
}) {
  const face = Math.min(6, Math.max(1, value ?? 1));
  const pips = PIP_LAYOUTS[face];
  const inner = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={rolling ? 'animate-dice-tumble' : 'transition-transform duration-150'}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="20"
        fill="#FFFDF8"
        stroke="#CBD5E1"
        strokeWidth="4"
      />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={face === 1 ? 11 : 8.5}
          fill={face === 1 || face === 6 ? '#E11D48' : '#0F172A'}
        />
      ))}
    </svg>
  );

  if (!onClick) {
    return <span className="inline-flex items-center justify-center drop-shadow-md">{inner}</span>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex items-center justify-center rounded-2xl drop-shadow-md transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 cursor-pointer"
    >
      {inner}
    </button>
  );
}

export function GameTopBar({
  title,
  subtitle,
  soundEnabled,
  onToggleSound,
  onPause,
  onExit,
}: {
  title: string;
  subtitle?: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPause: () => void;
  onExit: () => void;
}) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white dark:bg-[#18202B] border-b border-slate-200 dark:border-[#263142] pt-safe">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to hub"
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <Home className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold leading-tight text-slate-900 dark:text-white truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={onPause}
          aria-label="Pause game"
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Pause className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 id="confirm-modal-title" className="text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium border border-slate-200 dark:border-[#2D3A4D] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
              destructive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PauseModal({
  open,
  title,
  onResume,
  onRestart,
  onSaveExit,
  canSave = true,
}: {
  open: boolean;
  title: string;
  onResume: () => void;
  onRestart: () => void;
  onSaveExit: () => void;
  canSave?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 shadow-xl">
        <h2 id="pause-modal-title" className="text-xl font-semibold text-slate-900 dark:text-white">
          Paused
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Resume Match
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Game
          </button>
          <button
            type="button"
            onClick={onSaveExit}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            {canSave ? 'Save & Return Home' : 'Return Home'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResultModal({
  open,
  title,
  subtitle,
  rankings,
  coinsEarned,
  xpEarned,
  onPlayAgain,
  onHome,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  rankings: { rank: number; name: string; color?: PlayerColorId; metric: string }[];
  coinsEarned: number;
  xpEarned: number;
  onPlayAgain: () => void;
  onHome: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 shrink-0">
            <Trophy className="w-6 h-6" />
          </span>
          <div>
            <h2 id="result-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100 dark:divide-[#263142] border-y border-slate-100 dark:border-[#263142]">
          {rankings.map((row) => (
            <div key={row.rank + row.name} className="flex items-center justify-between py-2.5 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono font-bold tabular-nums w-6 text-slate-500 dark:text-slate-400">
                  #{row.rank}
                </span>
                {row.color && (
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PLAYER_COLORS[row.color].hex }}
                    aria-hidden="true"
                  />
                )}
                <span className="font-medium text-slate-900 dark:text-white truncate">{row.name}</span>
              </div>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                {row.metric}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
          <span>Rewards earned</span>
          <span className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
            +{coinsEarned} coins · +{xpEarned} XP
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onHome}
            className="min-h-[46px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Return Home
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            data-start="true"
            className="min-h-[46px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>(isIOS ? 'ios' : 'android');
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
        Installed on device
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowGuide(true);
      return;
    }
    setPlatformTab(isIOS ? 'ios' : 'android');
    setShowGuide(true);
  };

  const handleCopyUrl = () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    if (navigator.clipboard && url) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install ParlorBox app on phone"
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="install-guide-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Install ParlorBox
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Launch full-screen and play offline on your phone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0F141C]">
              <button
                type="button"
                onClick={() => setPlatformTab('android')}
                className={`min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  platformTab === 'android'
                    ? 'bg-white dark:bg-[#243041] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Android (Chrome)
              </button>
              <button
                type="button"
                onClick={() => setPlatformTab('ios')}
                className={`min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                  platformTab === 'ios'
                    ? 'bg-white dark:bg-[#243041] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                iPhone (Safari)
              </button>
            </div>

            {platformTab === 'android' ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 list-decimal list-inside">
                <li>Open the <strong>published public link</strong> in <strong>Chrome</strong> (private preview links block app install).</li>
                <li>Tap the <strong>⋮ menu</strong> button at the top-right corner of Chrome.</li>
                <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Tap <strong>Install</strong> to place ParlorBox on your home screen.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 list-decimal list-inside">
                <li>Open the app directly in <strong>Safari</strong> on your iPhone or iPad.</li>
                <li>Tap the <strong>Share</strong> icon (square with arrow pointing up).</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> at the top right to launch offline anytime.</li>
              </ol>
            )}

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#263142] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-[#2D3A4D] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {copied ? 'Link Copied!' : 'Copy App Link'}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
