import React, { useState, useEffect, useCallback } from 'react';
import './mobile.css';
import type { AppId, WallpaperId } from '../types/os';
import type { AppRegistryEntry } from '../data/appRegistry';
import { DEFAULT_WALLPAPER_ID, getWallpaperConfig } from '../data/wallpapers';
import { useAnimationsEnabled } from '../utils/useAnimations';
import { markLetterBoxSeen } from '../utils/useLetterBoxActivity';
import { sound } from '../utils/sound';
import { MobileWallpaper } from './components/MobileWallpaper';
import { MobileHomeScreen } from './components/MobileHomeScreen';
import { MobileAppHeader } from './components/MobileAppHeader';
import { MobileMochi } from './components/MobileMochi';
import { MobileNotificationBanner, type MobileBannerData } from './components/MobileNotificationBanner';
import { MobileBoot } from './components/MobileBoot';
import { MobileAboutSheet } from './components/MobileAboutSheet';
import { hasSeenAbout, markAboutSeen } from '../data/aboutContent';
import { MobileFilesApp } from './apps/MobileFilesApp';
import { MobileConnectApp } from './apps/MobileConnectApp';
import { MobileLetterBoxApp } from './apps/MobileLetterBoxApp';
import { MobileSkillsApp } from './apps/MobileSkillsApp';
import { MobileSocialsApp } from './apps/MobileSocialsApp';
import { MobileMusicApp } from './apps/MobileMusicApp';
import { MobileSettingsApp } from './apps/MobileSettingsApp';
import { MobileTerminalApp } from './apps/MobileTerminalApp';
import { MobileVoidApp } from './apps/MobileVoidApp';
import type { FolderId } from '../data/fileSystemData';

export interface MobileRoute {
  appId: AppId;
  title: string;
  folderId?: FolderId;
  projectId?: string;
  docId?: string;
}

export const MobileShell: React.FC = () => {
  const animationsEnabled = useAnimationsEnabled();

  const [hasBooted, setHasBooted] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('curio_boot_completed') === 'true';
    } catch {
      return false;
    }
  });

  const [filesOpened, setFilesOpened] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('curio_files_opened') === 'true';
    } catch {
      return false;
    }
  });
  const [letterboxOpened, setLetterboxOpened] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('curio_letterbox_opened') === 'true';
    } catch {
      return false;
    }
  });

  // Minimal 2-banner notification state (Home screen only, never stacked)
  const [dueBanners, setDueBanners] = useState<MobileBannerData[]>([]);
  const [shownBannerIds, setShownBannerIds] = useState<Set<string>>(() => new Set());
  const [activeBanner, setActiveBanner] = useState<MobileBannerData | null>(null);

  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [aboutResolved, setAboutResolved] = useState<boolean>(() => hasSeenAbout());

  // Auto-show About ~600ms after boot on first visit
  useEffect(() => {
    if (!hasBooted) return;
    if (hasSeenAbout()) {
      setAboutResolved(true);
      return;
    }
    const t = window.setTimeout(() => {
      setIsAboutOpen(true);
    }, 600);
    return () => clearTimeout(t);
  }, [hasBooted]);

  const handleCloseAbout = useCallback(() => {
    markAboutSeen();
    setIsAboutOpen(false);
    setAboutResolved(true);
  }, []);

  const [currentWallpaper, setCurrentWallpaper] = useState<WallpaperId>(() => {
    try {
      const saved = localStorage.getItem('curio_wallpaper');
      if (saved) return getWallpaperConfig(saved).id;
    } catch { /* ignore */ }
    return DEFAULT_WALLPAPER_ID;
  });

  const handleSelectWallpaper = useCallback((id: WallpaperId) => {
    const validId = getWallpaperConfig(id).id;
    setCurrentWallpaper(validId);
    try {
      localStorage.setItem('curio_wallpaper', validId);
    } catch { /* ignore */ }
  }, []);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sound.enabled = next;
      if (next) sound.playClick();
      return next;
    });
  }, []);

  // Navigation stack: empty = Home Screen
  const [navStack, setNavStack] = useState<MobileRoute[]>([]);

  // Push a route onto stack AND browser history
  const pushRoute = useCallback((route: MobileRoute) => {
    if (route.appId === 'letterbox') {
      markLetterBoxSeen();
      setLetterboxOpened(true);
      try {
        sessionStorage.setItem('curio_letterbox_opened', 'true');
      } catch { /* ignore */ }
    }
    if (route.appId === 'files') {
      setFilesOpened(true);
      try {
        sessionStorage.setItem('curio_files_opened', 'true');
      } catch { /* ignore */ }
    }
    setActiveBanner(null);
    setNavStack((prev) => {
      const next = [...prev, route];
      window.history.pushState({ mobileDepth: next.length }, '');
      return next;
    });
  }, []);

  // Open an app from Home Screen (or shortcut)
  const handleOpenApp = useCallback(
    (entry: AppRegistryEntry) => {
      if (entry.id === 'about') {
        setActiveBanner(null);
        setIsAboutOpen(true);
        return;
      }
      if (entry.targetFolder) {
        pushRoute({
          appId: 'files',
          title: entry.title,
          folderId: entry.targetFolder as FolderId,
        });
        return;
      }
      if (entry.appId) {
        pushRoute({
          appId: entry.appId,
          title: entry.mobileLabel ?? entry.title,
        });
      }
    },
    [pushRoute]
  );

  // Pop one level via browser history so Android/iOS back stays in sync
  const goBack = useCallback(() => {
    if (navStack.length > 0) {
      window.history.back();
    }
  }, [navStack.length]);

  useEffect(() => {
    const handlePopState = () => {
      setNavStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen to global wallpaper changes (e.g. from Settings or Terminal)
  useEffect(() => {
    const handleWallpaperEvent = (e: Event) => {
      const detail = (e as CustomEvent<WallpaperId>).detail;
      if (detail) handleSelectWallpaper(detail);
    };
    window.addEventListener('curio:change-wallpaper', handleWallpaperEvent);
    return () => window.removeEventListener('curio:change-wallpaper', handleWallpaperEvent);
  }, [handleSelectWallpaper]);

  const currentRoute = navStack.length > 0 ? navStack[navStack.length - 1] : null;
  const parentTitle =
    navStack.length > 1 ? navStack[navStack.length - 2].title : 'Home';

  // Schedule the 2 session nudges (12s for Files, 40s for LetterBox) — only AFTER About is resolved
  useEffect(() => {
    if (!hasBooted || !aboutResolved) return;
    const t1 = window.setTimeout(() => {
      setDueBanners((prev) =>
        prev.some((b) => b.id === 'files-nudge')
          ? prev
          : [...prev, { id: 'files-nudge', text: 'Psst, the good stuff is in Files. 📁', targetApp: 'files' }]
      );
    }, 12000);

    const t2 = window.setTimeout(() => {
      setDueBanners((prev) =>
        prev.some((b) => b.id === 'letterbox-nudge')
          ? prev
          : [...prev, { id: 'letterbox-nudge', text: 'Leave a letter. 💌 Say anything.', targetApp: 'letterbox' }]
      );
    }, 40000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [hasBooted, aboutResolved]);

  // Show next eligible banner only while on Home screen; if returning from an app, wait ~3s
  useEffect(() => {
    if (!hasBooted || currentRoute !== null || activeBanner !== null) return;

    const nextBanner = dueBanners.find((b) => {
      if (shownBannerIds.has(b.id)) return false;
      if (b.id === 'files-nudge' && filesOpened) return false;
      if (b.id === 'letterbox-nudge' && letterboxOpened) return false;
      return true;
    });

    if (!nextBanner) return;

    const showTimer = window.setTimeout(() => {
      setShownBannerIds((prev) => new Set(prev).add(nextBanner.id));
      setActiveBanner(nextBanner);
    }, 3000);

    return () => clearTimeout(showTimer);
  }, [hasBooted, currentRoute, activeBanner, dueBanners, shownBannerIds, filesOpened, letterboxOpened]);

  // Auto-dismiss active banner after ~5 seconds
  useEffect(() => {
    if (!activeBanner) return;
    const dismissTimer = window.setTimeout(() => {
      setActiveBanner(null);
    }, 5000);
    return () => clearTimeout(dismissTimer);
  }, [activeBanner]);

  return (
    <div
      className={`mobile-shell ${!animationsEnabled ? 'mobile-no-anim' : ''}`}
      data-sound-enabled={soundEnabled}
    >
      {!hasBooted ? (
        <MobileBoot onComplete={() => setHasBooted(true)} />
      ) : (
        <>
          {/* Full-bleed Wallpaper */}
          <MobileWallpaper id={currentWallpaper} />

          {/* Slim Notification Banner (Home screen only) */}
          {!currentRoute && (
            <MobileNotificationBanner
              banner={activeBanner}
              onTap={(appId) => {
                setActiveBanner(null);
                pushRoute({
                  appId,
                  title: appId === 'files' ? 'Files' : 'LetterBox',
                });
              }}
              onDismiss={() => setActiveBanner(null)}
            />
          )}

          {/* Home Screen */}
          {!currentRoute && (
            <MobileHomeScreen
              onOpenApp={handleOpenApp}
              onOpenAbout={() => {
                setActiveBanner(null);
                setIsAboutOpen(true);
              }}
              onOpenMusic={() => pushRoute({ appId: 'music', title: 'Music' })}
              mochiSlot={<MobileMochi />}
            />
          )}

          {/* Mobile 3-page About Onboarding Sheet */}
          <MobileAboutSheet
            isOpen={isAboutOpen}
            wallpaperId={currentWallpaper}
            onClose={handleCloseAbout}
            onSeeProjects={() => {
              markAboutSeen();
              setIsAboutOpen(false);
              setAboutResolved(true);
              pushRoute({ appId: 'files', title: 'Projects', folderId: 'projects' });
            }}
          />

      {/* Full-screen Active App */}
      {currentRoute && (
        <div
          key={`${currentRoute.appId}-${navStack.length}`}
          className={`fixed inset-0 z-30 flex flex-col bg-slate-950/96 ${
            navStack.length === 1 ? 'animate-mobile-app-open' : 'animate-mobile-slide-in'
          }`}
        >
          <MobileAppHeader
            title={currentRoute.title}
            backLabel={parentTitle}
            onBack={goBack}
          />
          <div
            className={`flex-1 min-h-0 ${
              currentRoute.appId === 'terminal' ? 'overflow-hidden' : 'overflow-y-auto mobile-scroll'
            }`}
          >
            {currentRoute.appId === 'files' && (
              <MobileFilesApp
                folderId={currentRoute.folderId}
                projectId={currentRoute.projectId}
                docId={currentRoute.docId}
                onPushFolder={(folderId, title) =>
                  pushRoute({ appId: 'files', title, folderId })
                }
                onPushProject={(projectId, title) =>
                  pushRoute({ appId: 'files', title, folderId: 'projects', projectId })
                }
                onPushDoc={(docId, title) =>
                  pushRoute({ appId: 'files', title, folderId: currentRoute.folderId, docId })
                }
              />
            )}
            {currentRoute.appId === 'gmail' && <MobileConnectApp />}
            {currentRoute.appId === 'letterbox' && <MobileLetterBoxApp />}
            {currentRoute.appId === 'skills' && <MobileSkillsApp />}
            {currentRoute.appId === 'socials' && <MobileSocialsApp />}
            {currentRoute.appId === 'music' && <MobileMusicApp />}
            {currentRoute.appId === 'settings' && (
              <MobileSettingsApp
                currentWallpaper={currentWallpaper}
                onSelectWallpaper={handleSelectWallpaper}
                soundEnabled={soundEnabled}
                onToggleSound={toggleSound}
              />
            )}
            {currentRoute.appId === 'terminal' && <MobileTerminalApp />}
            {currentRoute.appId === 'void' && <MobileVoidApp />}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default MobileShell;
