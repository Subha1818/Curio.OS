import React from 'react';
import { APP_REGISTRY, mobileLayout, type AppRegistryEntry } from '../../data/appRegistry';
import { MobileIconTile } from './MobileIconTile';
import { useLetterBoxActivity } from '../../utils/useLetterBoxActivity';
import { useVoid } from '../../context/VoidContext';
import { useMusic } from '../../context/MusicContext';
import { Music } from 'lucide-react';
import { sound } from '../../utils/sound';

interface MobileHomeScreenProps {
  onOpenApp: (entry: AppRegistryEntry) => void;
  onOpenMusic: () => void;
  mochiSlot?: React.ReactNode;
}

export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  onOpenApp,
  onOpenMusic,
  mochiSlot,
}) => {
  const hasNewLetters = useLetterBoxActivity();
  const { isVoidAwoken } = useVoid();
  const { currentTrack, isPlaying } = useMusic();

  const dockSet = new Set(mobileLayout.dock);

  const dockApps = mobileLayout.dock
    .map((id) => APP_REGISTRY.find((entry) => entry.id === id))
    .filter((entry): entry is AppRegistryEntry => Boolean(entry && !entry.mobileHidden));

  const gridApps = APP_REGISTRY.filter(
    (entry) => !entry.mobileHidden && !dockSet.has(entry.id)
  );

  return (
    <div className="relative z-10 w-full h-[100dvh] flex flex-col justify-between mobile-pt-safe mobile-pb-safe">
      {/* Top wordmark + optional VOID indicator */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2 shrink-0">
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

      {/* 4-column App Grid */}
      <main className="flex-1 overflow-y-auto mobile-scroll px-4 pt-4 pb-6">
        <div className="grid grid-cols-4 gap-x-3 gap-y-6 justify-items-center max-w-md mx-auto">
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

      {/* Bottom area: Now Playing pill + Mochi + Glass Dock */}
      <div className="shrink-0 px-3 pb-3 flex flex-col items-center gap-2">
        {/* Mochi sits cleanly on top of the dock */}
        {mochiSlot && <div className="w-full flex justify-center pointer-events-auto">{mochiSlot}</div>}

        {/* Now Playing pill when audio is active */}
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

        {/* Pinned Glass Dock */}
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
