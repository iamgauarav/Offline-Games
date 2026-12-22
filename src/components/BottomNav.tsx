import React from 'react';
import { Award, Gamepad2, Home, Settings, User } from 'lucide-react';
import { t } from '../core/i18n';
import type { LanguageCode, NavTab } from '../core/types';
import { ParlorLogoMark } from './DesignPrimitives';

const NAV_ITEMS: { id: NavTab; labelKey: Parameters<typeof t>[1]; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', labelKey: 'nav_home', icon: Home },
  { id: 'games', labelKey: 'nav_games', icon: Gamepad2 },
  { id: 'achievements', labelKey: 'nav_achievements', icon: Award },
  { id: 'profile', labelKey: 'nav_profile', icon: User },
  { id: 'settings', labelKey: 'nav_settings', icon: Settings },
];

export function AppNavigation({
  activeTab,
  language,
  onSelect,
  coins,
  level,
}: {
  activeTab: NavTab;
  language: LanguageCode;
  onSelect: (tab: NavTab) => void;
  coins: number;
  level: number;
}) {
  return (
    <>
      {/* Desktop Left Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#141B24] border-r border-slate-200 dark:border-[#242F40] p-5">
        <button
          type="button"
          onClick={() => onSelect('home')}
          className="flex items-center gap-3 text-left mb-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-xl"
        >
          <ParlorLogoMark size={36} />
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            ParlorBox
          </span>
        </button>

        <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ id, labelKey, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-3 min-h-[46px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-amber-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E2735] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{t(language, labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-[#242F40] text-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Level</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">{level}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Coins</span>
            <span className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {coins.toLocaleString()}
            </span>
          </div>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Offline mode ready · Local save
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar (kept compact <= 68px for 15% cap) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 bg-white dark:bg-[#141B24] border-t border-slate-200 dark:border-[#242F40] pb-safe"
      >
        {NAV_ITEMS.map(({ id, labelKey, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[56px] gap-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{t(language, labelKey)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
