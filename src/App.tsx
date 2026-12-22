import { useCallback, useEffect, useState } from 'react';
import { Award, Check } from 'lucide-react';
import { audio } from './core/audio';
import { ACHIEVEMENTS, DAILY_CHALLENGES } from './core/catalog';
import { useOnlineStatus } from './core/pwa';
import {
  applyMatchOutcome,
  clearSavedMatch,
  createDefaultProfile,
  getDailyRewardAmount,
  loadLastGameId,
  loadProfiles,
  loadSavedMatches,
  loadSettings,
  resetAllLocalData,
  saveLastGameId,
  saveProfiles,
  saveSettings,
  todayKey,
} from './core/storage';
import type {
  AppSettings,
  GameId,
  MatchRecord,
  NavTab,
  PlayerProfile,
  SavedMatch,
} from './core/types';
import { AppNavigation } from './components/BottomNav';
import { LocalLobby, type LaunchConfig } from './components/LocalLobby';
import { HomeScreen } from './screens/HomeScreen';
import { GamesScreen } from './screens/GamesScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { LudoView } from './games/ludo/LudoView';
import { SnakeLadderView } from './games/snakeLadder/SnakeLadderView';
import { BlockPuzzleView } from './games/blockPuzzle/BlockPuzzleView';
import { BusinessTycoonView } from './games/businessTycoon/BusinessTycoonView';
import type { LudoState } from './games/ludo/engine';
import type { SnakeLadderState } from './games/snakeLadder/engine';
import type { BlockPuzzleState } from './games/blockPuzzle/engine';
import type { TycoonState } from './games/businessTycoon/engine';

type RouteState =
  | { view: 'hub'; tab: NavTab }
  | { view: 'lobby'; gameId: GameId }
  | { view: 'playing'; config: LaunchConfig };

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [profileBundle, setProfileBundle] = useState(() => loadProfiles());
  const [savedMatches, setSavedMatches] = useState<Partial<Record<GameId, SavedMatch>>>(() => loadSavedMatches());
  const [lastGameId, setLastGameId] = useState<GameId>(() => loadLastGameId());
  const [route, setRoute] = useState<RouteState>({ view: 'hub', tab: 'home' });
  const [toast, setToast] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const activeProfile =
    profileBundle.profiles.find((p) => p.id === profileBundle.activeId) ?? profileBundle.profiles[0];

  // Sync Tailwind v4 dark class & audio config
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    audio.configure({
      soundEnabled: settings.soundEnabled,
      musicEnabled: settings.musicEnabled,
      vibrationEnabled: settings.vibrationEnabled,
    });
  }, [settings.soundEnabled, settings.musicEnabled, settings.vibrationEnabled]);

  useEffect(() => {
    saveProfiles(profileBundle.profiles, profileBundle.activeId);
  }, [profileBundle]);

  useEffect(() => {
    document.body.dataset.state = route.view === 'playing' ? 'playing' : 'hub';
  }, [route.view]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }, []);

  const updateActiveProfile = useCallback(
    (updater: (p: PlayerProfile) => PlayerProfile) => {
      setProfileBundle((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === prev.activeId ? updater(p) : p)),
      }));
    },
    [],
  );

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    audio.play('click');
  }, []);

  const handleClaimDailyReward = useCallback(() => {
    const info = getDailyRewardAmount(activeProfile);
    if (!info.canClaim) return;
    audio.play('coin');
    updateActiveProfile((p) => ({
      ...p,
      coins: p.coins + info.amount,
      xp: p.xp + 40,
      claimedDailyDate: todayKey(),
      dailyStreak: p.dailyStreak + 1,
    }));
    showToast(`Claimed +${info.amount} daily coins!`);
  }, [activeProfile, updateActiveProfile, showToast]);

  const handleClaimChallenge = useCallback(
    (challengeId: string) => {
      const def = DAILY_CHALLENGES.find((c) => c.id === challengeId);
      if (!def) return;
      const key = `${todayKey()}:${challengeId}`;
      const prog = activeProfile.dailyChallengeProgress[key];
      if (!prog || prog.value < def.goal || prog.claimed) return;
      audio.play('achievement');
      updateActiveProfile((p) => ({
        ...p,
        coins: p.coins + def.rewardCoins,
        xp: p.xp + def.rewardXp,
        dailyChallengeProgress: {
          ...p.dailyChallengeProgress,
          [key]: { ...prog, claimed: true },
        },
      }));
      showToast(`${def.title} complete! +${def.rewardCoins} coins`);
    },
    [activeProfile, updateActiveProfile, showToast],
  );

  const handleMatchFinished = useCallback(
    (record: MatchRecord) => {
      const result = applyMatchOutcome(activeProfile, record);
      setProfileBundle((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === prev.activeId ? result.updated : p)),
      }));
      setSavedMatches(loadSavedMatches());
      if (result.newlyUnlocked.length > 0) {
        const first = ACHIEVEMENTS.find((a) => a.id === result.newlyUnlocked[0]);
        audio.play('achievement');
        showToast(`Achievement unlocked: ${first?.title ?? 'Badge earned'}!`);
      }
    },
    [activeProfile, showToast],
  );

  const handleStartGame = useCallback((config: LaunchConfig) => {
    audio.play('click');
    setLastGameId(config.gameId);
    saveLastGameId(config.gameId);
    setRoute({ view: 'playing', config });
  }, []);

  const handleResumeFromHome = useCallback(
    (gameId: GameId) => {
      const saved = savedMatches[gameId];
      if (!saved) return;
      audio.play('click');
      setLastGameId(gameId);
      saveLastGameId(gameId);
      setRoute({
        view: 'playing',
        config: {
          gameId,
          seats: [],
          resumeSaved: true,
        },
      });
    },
    [savedMatches],
  );

  const handleExitGame = useCallback(() => {
    audio.play('click');
    setSavedMatches(loadSavedMatches());
    setRoute({ view: 'hub', tab: 'home' });
  }, []);

  const handleClearSaved = useCallback((gameId: GameId) => {
    clearSavedMatch(gameId);
    setSavedMatches(loadSavedMatches());
    audio.play('click');
  }, []);

  // Active Game Views (Full-Viewport Play Shell)
  if (route.view === 'playing') {
    const { config } = route;
    const saved = config.resumeSaved ? savedMatches[config.gameId] : undefined;

    if (config.gameId === 'ludo') {
      return (
        <LudoView
          initialSeats={config.seats}
          initialState={saved?.state as LudoState | undefined}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          onMatchFinished={handleMatchFinished}
          onExit={handleExitGame}
        />
      );
    }

    if (config.gameId === 'snakeLadder') {
      return (
        <SnakeLadderView
          initialSeats={config.seats}
          initialTheme={config.snakeTheme ?? settings.snakeBoardTheme}
          initialState={saved?.state as SnakeLadderState | undefined}
          unlockedThemes={activeProfile.unlockedThemes}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          onMatchFinished={handleMatchFinished}
          onExit={handleExitGame}
        />
      );
    }

    if (config.gameId === 'blockPuzzle') {
      return (
        <BlockPuzzleView
          mode={config.blockMode ?? 'classic'}
          seats={config.seats}
          initialState={saved?.state as BlockPuzzleState | undefined}
          bestScore={activeProfile.statsByGame.blockPuzzle.bestScore}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          onMatchFinished={handleMatchFinished}
          onExit={handleExitGame}
        />
      );
    }

    return (
      <BusinessTycoonView
        initialSeats={config.seats}
        victoryMode={config.tycoonVictoryMode ?? 'netWorth'}
        initialState={saved?.state as TycoonState | undefined}
        soundEnabled={settings.soundEnabled}
        onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        onMatchFinished={handleMatchFinished}
        onExit={handleExitGame}
      />
    );
  }

  // Hub Shell (Desktop Left Rail + Mobile Bottom Tab Bar)
  const activeTab: NavTab = route.view === 'hub' ? route.tab : 'games';
  const levelNum = (() => {
    let lvl = 1;
    let rem = activeProfile.xp;
    let req = 200;
    while (rem >= req) {
      rem -= req;
      lvl += 1;
      req = 200 + (lvl - 1) * 80;
    }
    return lvl;
  })();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F5F7] dark:bg-[#0F141C] text-[#111827] dark:text-[#F3F6FA]">
      <AppNavigation
        activeTab={activeTab}
        language={settings.language}
        coins={activeProfile.coins}
        level={levelNum}
        onSelect={(tab) => {
          audio.play('click');
          setRoute({ view: 'hub', tab });
        }}
      />

      <main className="flex-1 min-w-0">
        {route.view === 'lobby' && (
          <LocalLobby
            gameId={route.gameId}
            profile={activeProfile}
            savedMatch={savedMatches[route.gameId]}
            preferredSnakeTheme={settings.snakeBoardTheme}
            onBack={() => setRoute({ view: 'hub', tab: 'games' })}
            onStart={handleStartGame}
            onClearSaved={handleClearSaved}
          />
        )}

        {route.view === 'hub' && route.tab === 'home' && (
          <HomeScreen
            profile={activeProfile}
            settings={settings}
            savedMatches={savedMatches}
            lastGameId={lastGameId}
            onSelectGame={(gameId) => {
              audio.play('click');
              setRoute({ view: 'lobby', gameId });
            }}
            onResumeGame={handleResumeFromHome}
            onClaimDailyReward={handleClaimDailyReward}
            onClaimChallenge={handleClaimChallenge}
            onNavigate={(tab) => {
              audio.play('click');
              setRoute({ view: 'hub', tab });
            }}
          />
        )}

        {route.view === 'hub' && route.tab === 'games' && (
          <GamesScreen
            profile={activeProfile}
            onSelectGame={(gameId) => {
              audio.play('click');
              setRoute({ view: 'lobby', gameId });
            }}
          />
        )}

        {route.view === 'hub' && route.tab === 'achievements' && (
          <AchievementsScreen
            profile={activeProfile}
            activeSnakeTheme={settings.snakeBoardTheme}
            onUnlockAvatar={(id, cost) => {
              if (activeProfile.coins < cost) return;
              audio.play('coin');
              updateActiveProfile((p) => ({
                ...p,
                coins: p.coins - cost,
                unlockedAvatars: [...p.unlockedAvatars, id],
                avatarId: id,
              }));
              showToast('New avatar unlocked & equipped!');
            }}
            onEquipAvatar={(id) => {
              audio.play('click');
              updateActiveProfile((p) => ({ ...p, avatarId: id }));
            }}
            onUnlockTheme={(id, cost) => {
              if (activeProfile.coins < cost) return;
              audio.play('coin');
              updateActiveProfile((p) => ({
                ...p,
                coins: p.coins - cost,
                unlockedThemes: [...p.unlockedThemes, id],
              }));
              handleUpdateSettings({ snakeBoardTheme: id as 'jungle' | 'royal' | 'ocean' });
              showToast('New board theme unlocked!');
            }}
            onSelectTheme={(id) => {
              handleUpdateSettings({ snakeBoardTheme: id });
              showToast(`Default board set to ${id}.`);
            }}
          />
        )}

        {route.view === 'hub' && route.tab === 'profile' && (
          <ProfileScreen
            profiles={profileBundle.profiles}
            activeProfile={activeProfile}
            onSwitchProfile={(id) => {
              audio.play('click');
              setProfileBundle((prev) => ({ ...prev, activeId: id }));
            }}
            onCreateProfile={(name) => {
              audio.play('click');
              const fresh = createDefaultProfile(name, 'compass');
              setProfileBundle((prev) => ({
                profiles: [...prev.profiles, fresh],
                activeId: fresh.id,
              }));
              showToast(`Profile "${name}" created.`);
            }}
            onUpdateProfile={(patch) => {
              audio.play('click');
              updateActiveProfile((p) => ({ ...p, ...patch }));
              showToast('Profile updated.');
            }}
            onDeleteProfile={(id) => {
              setProfileBundle((prev) => {
                if (prev.profiles.length <= 1) return prev;
                const remaining = prev.profiles.filter((p) => p.id !== id);
                return {
                  profiles: remaining,
                  activeId: prev.activeId === id ? remaining[0].id : prev.activeId,
                };
              });
              showToast('Profile deleted.');
            }}
          />
        )}

        {route.view === 'hub' && route.tab === 'settings' && (
          <SettingsScreen
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetAllData={() => {
              const reset = resetAllLocalData();
              setSettings(reset.settings);
              setProfileBundle({ profiles: reset.profiles, activeId: reset.activeId });
              setSavedMatches({});
              showToast('Local data reset.');
            }}
          />
        )}
      </main>

      {/* Non-intrusive offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 z-40 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 text-xs font-medium shadow-lg">
          Offline Mode — All games available
        </div>
      )}

      {/* Action toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-xl border border-slate-700"
        >
          {toast.includes('Achievement') ? <Award className="w-4 h-4 text-amber-400" /> : <Check className="w-4 h-4 text-emerald-400" />}
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
