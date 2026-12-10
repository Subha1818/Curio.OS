import React from 'react';
import { APP_REGISTRY, mobileLayout, type AppRegistryEntry } from '../../data/appRegistry';
import { MobileIconTile } from './MobileIconTile';
import { GitHubWidget } from '../../components/GitHubWidget';
import { AboutWidget } from '../../components/AboutWidget';
import { useLetterBoxActivity } from '../../utils/useLetterBoxActivity';
import { useVoid } from '../../context/VoidContext';
import { useMusic } from '../../context/MusicContext';
import { Music } from 'lucide-react';
import { sound } from '../../utils/sound';

interface MobileHomeScreenProps {
  onOpenApp: (entry: AppRegistryEntry) => void;
  onOpenAbout: () => void;
  onOpenMusic: () => void;
  mochiSlot?: React.ReactNode;
}

export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  onOpenApp,
  onOpenAbout,
  onOpenMusic,
  mochiSlot,
}) => {
  const hasNewLetters = useLetterBoxActivity();
  const { isVoidAwoken } = useVoid();
  const { currentTrack, isPlaying } = useMusic();

  const dockApps = mobileLayout.dock
    .map((id) => APP_REGISTRY.find((entry) => entry.id === id))
    .filter((entry): entry is AppRegistryEntry => Boolean(entry && !entry.mobileHidden));

  const gridApps = mobileLayout.order
    .map((id) => APP_REGISTRY.find((entry) => entry.id === id))
    .filter((entry): entry is AppRegistryEntry => Boolean(entry && !entry.mobileHidden))
    .slice(0, 8);

  return (
    <div className="relative z-10 w-full h-[100dvh] overflow-hidden flex flex-col justify-between mobile-pt-safe mobile-pb-safe">
      {/* 1. Top wordmark + optional VOID indicator */}
      <div className="px-5 pt-3.5 pb-2 flex items-center justify-between gap-2 shrink-0">
        <span className="font-pixel text-[11px] tracking-wider text-slate-300/65 drop-shadow">
          Curio.OS
        </span>

        {isVoidAwoken && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/75 border border-rose-500/40 text-rose-300 text-[11px] font-mono shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            VOID.EXE has noticed you
          </span>
        )}
      </div>

      {/* 2. Top Widgets Row: About notch (left) + GitHub widget (right, compact), hidden if height < 640px */}
      <div className="px-4 pb-3 shrink-0 mobile-hide-short max-w-md mx-auto w-full flex items-stretch gap-2.5">
        <AboutWidget
          variant="mobile"
          onOpen={onOpenAbout}
          className="w-[118px] shrink-0"
        />
        <GitHubWidget
          isMobile
          size="compact"
          weeksCount={11}
          className="flex-1 min-w-0"
        />
      </div>

      {/* 3. App Grid: 4 columns, exactly 8 apps = 2 full rows */}
      <main className="px-4 pt-1 shrink-0">
        <div className="grid grid-cols-4 gap-x-3 gap-y-5 justify-items-center max-w-md mx-auto">
          {gridApps.map((entry) => (
            <MobileIconTile
              key={entry.id}
              entry={entry}
              hasNewActivity={entry.id === 'letterbox' && hasNewLetters}
              isJittering={isVoidAwoken}
              onOpen={onOpenApp}
            />
          ))}
        </div>
      </main>

      {/* 4. Empty breathing space */}
      <div className="flex-1 min-h-0" />

      {/* 5. Bottom area: Mochi + Now Playing pill + Glass Dock */}
      <div className="shrink-0 px-3 pb-3 flex flex-col items-center gap-2">
        {mochiSlot && <div className="w-full flex justify-center pointer-events-auto">{mochiSlot}</div>}

        {isPlaying && currentTrack && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenMusic();
            }}
            className="w-full max-w-md px-3.5 py-2 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-purple-500/35 flex items-center justify-between gap-2.5 shadow-lg active:scale-[0.98] transition-transform min-h-[44px]"
            aria-label={`Now playing ${currentTrack.title}. Tap to open Music Player`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                <Music className="w-3.5 h-3.5 text-purple-300 animate-pulse" />
              </span>
              <div className="min-w-0 text-left">
                <p className="text-xs font-medium text-slate-100 truncate">{currentTrack.title}</p>
                <p className="text-[11px] text-slate-400 truncate">{currentTrack.artist}</p>
              </div>
            </div>
            <span className="text-[11px] text-purple-300 font-medium shrink-0">Playing</span>
          </button>
        )}

        <nav
          aria-label="Dock"
          className="w-full max-w-md px-3 py-2.5 rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/15 shadow-[0_12px_36px_rgba(2,6,23,0.75)]"
        >
          <div className="grid grid-cols-4 gap-2 justify-items-center">
            {dockApps.map((entry) => (
              <MobileIconTile
                key={entry.id}
                entry={entry}
                size="dock"
                isJittering={isVoidAwoken}
                onOpen={onOpenApp}
              />
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};
