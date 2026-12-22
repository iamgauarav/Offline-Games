import React, { useState } from 'react';
import { Moon, Sun, Trash2, Volume2, Music, Smartphone, ShieldCheck, Info } from 'lucide-react';
import { LANGUAGES, t } from '../core/i18n';
import type { AppSettings, LanguageCode } from '../core/types';
import { ConfirmModal, PWAInstallButton } from '../components/DesignPrimitives';

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#121822] text-slate-700 dark:text-slate-200 inline-flex items-center justify-center shrink-0">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsScreen({
  settings,
  onUpdateSettings,
  onResetAllData,
}: {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllData: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12 space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t(settings.language, 'settings_title')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize theme, sound, language, and offline device storage.
        </p>
      </div>

      {/* Theme */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          {t(settings.language, 'appearance')}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`flex items-center justify-center gap-2 min-h-[48px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
              settings.theme === 'light'
                ? 'border-amber-500 bg-amber-50 text-slate-900'
                : 'border-slate-200 dark:border-[#263142] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E2735]'
            }`}
          >
            <Sun className="w-4 h-4" />
            {t(settings.language, 'light_mode')}
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`flex items-center justify-center gap-2 min-h-[48px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
              settings.theme === 'dark'
                ? 'border-amber-500 bg-amber-950/30 text-white'
                : 'border-slate-200 dark:border-[#263142] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E2735]'
            }`}
          >
            <Moon className="w-4 h-4" />
            {t(settings.language, 'dark_mode')}
          </button>
        </div>
      </section>

      {/* Audio & Vibration */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          {t(settings.language, 'audio_haptics')}
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-[#263142]">
          <ToggleRow
            icon={<Volume2 className="w-5 h-5" />}
            title={t(settings.language, 'sound_effects')}
            description="Dice rolls, token hops, captures, clears, and coin chimes."
            checked={settings.soundEnabled}
            onChange={(val) => onUpdateSettings({ soundEnabled: val })}
          />
          <ToggleRow
            icon={<Music className="w-5 h-5" />}
            title={t(settings.language, 'background_music')}
            description="Gentle synthesized ambient tabletop chords."
            checked={settings.musicEnabled}
            onChange={(val) => onUpdateSettings({ musicEnabled: val })}
          />
          <ToggleRow
            icon={<Smartphone className="w-5 h-5" />}
            title={t(settings.language, 'vibration')}
            description="Tactile haptic pulses on supported phones."
            checked={settings.vibrationEnabled}
            onChange={(val) => onUpdateSettings({ vibrationEnabled: val })}
          />
        </div>
      </section>

      {/* Language & Offline Install */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(settings.language, 'language')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Modular localization ready for additional regions.
            </p>
          </div>
          <select
            aria-label="Select application language"
            value={settings.language}
            onChange={(e) => onUpdateSettings({ language: e.target.value as LanguageCode })}
            className="px-4 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#121822] border border-slate-200 dark:border-[#2D3A4D] text-sm font-medium text-slate-900 dark:text-white"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-[#263142] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Install for Offline Play</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add ParlorBox to your home screen to play in airplane mode.
            </p>
          </div>
          <PWAInstallButton />
        </div>
      </section>

      {/* Privacy & About */}
      <section className="bg-white dark:bg-[#18202B] border border-slate-200 dark:border-[#263142] rounded-2xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t(settings.language, 'privacy_title')}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              ParlorBox runs completely on your device. Profiles, match history, virtual coins, saved games, and preferences never leave local storage and require zero accounts or internet access.
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-[#263142] flex items-start gap-3">
          <Info className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">About ParlorBox</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Offline multi-game tabletop collection featuring Ludo, Snake & Ladder, Block Puzzle, and Business Tycoon. Virtual coins hold no real-money value.
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-[#263142] flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {t(settings.language, 'reset_data')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Erase all local profiles, coins, achievements, and saved matches.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            Reset
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmReset}
        title="Reset all local data?"
        message="This removes every profile, match history entry, saved game, unlocked theme, and coin balance stored on this device."
        confirmLabel="Erase Everything"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          onResetAllData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
