import { useState, useEffect, useCallback, useRef } from 'react';
import { WindowManagerProvider, useWindowManager } from './context/WindowManagerContext';
import { useVoid } from './context/VoidContext';
import { BootSequence, getTimeBasedGreeting } from './components/BootSequence';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { StartMenu } from './components/StartMenu';
import { NotificationCenter } from './components/NotificationCenter';
import { NamePopup } from './components/NamePopup';
import { NotificationManager } from './components/NotificationManager';
import { AboutCard } from './components/AboutCard';
import { AboutWidget } from './components/AboutWidget';
import { GitHubWidget } from './components/GitHubWidget';
import { hasSeenAbout, markAboutSeen } from './data/aboutContent';
import type { WallpaperId, SystemNotification } from './types/os';
import { DEFAULT_WALLPAPER_ID, getWallpaperConfig } from './data/wallpapers';
import { useCursorStyle } from './utils/useCursorStyle';
import { sound } from './utils/sound';
import { getNickname, hasAskedName } from './utils/identity';

// ── Inner OS shell (has access to AuthContext + VoidContext) ────────────────
function CurioShell() {
  useCursorStyle();
  const { isVoidAwoken } = useVoid();
  const { openApp } = useWindowManager();

  const [hasBooted, setHasBooted] = useState<boolean>(() => {
    return sessionStorage.getItem('curio_boot_completed') === 'true';
  });

  const [currentWallpaper, setCurrentWallpaper] = useState<WallpaperId>(() => {
    try {
      const defaultMigrated = localStorage.getItem('curio_wallpaper_migrated_v2');
      if (!defaultMigrated) {
        localStorage.setItem('curio_wallpaper_migrated_v2', 'true');
        const saved = localStorage.getItem('curio_wallpaper');
        if (!saved || saved === 'twilight-peaks') {
          localStorage.setItem('curio_wallpaper', DEFAULT_WALLPAPER_ID);
          return DEFAULT_WALLPAPER_ID;
        }
      }
      const saved = localStorage.getItem('curio_wallpaper');
      if (saved) {
        return getWallpaperConfig(saved).id;
      }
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
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isShutDown, setIsShutDown] = useState(false);
  
  const [showNamePopup, setShowNamePopup] = useState(false);
  const [namePopupResolved, setNamePopupResolved] = useState(false);

  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [aboutResolved, setAboutResolved] = useState<boolean>(() => hasSeenAbout());

  // Auto-show About ~600ms after boot on first visit (or every session if configured)
  useEffect(() => {
    if (!hasBooted) return;
    if (hasSeenAbout()) {
      setAboutResolved(true);
      return;
    }
    const t = setTimeout(() => {
      setIsAboutOpen(true);
    }, 600);
    return () => clearTimeout(t);
  }, [hasBooted]);

  // Listen for manual About icon clicks
  useEffect(() => {
    const handleOpenAbout = () => setIsAboutOpen(true);
    window.addEventListener('curio:open-about', handleOpenAbout);
    return () => window.removeEventListener('curio:open-about', handleOpenAbout);
  }, []);

  const handleCloseAbout = useCallback(() => {
    markAboutSeen();
    setIsAboutOpen(false);
    setAboutResolved(true);
  }, []);

  const handleAboutSeeProjects = useCallback(() => {
    markAboutSeen();
    setIsAboutOpen(false);
    setAboutResolved(true);
    try {
      sessionStorage.setItem('curio_files_target_folder', 'projects');
    } catch { /* ignore */ }
    openApp('files');
    window.dispatchEvent(new CustomEvent('curio_files_navigate', { detail: 'projects' }));
  }, [openApp]);

  useEffect(() => {
    if (hasBooted && aboutResolved && !namePopupResolved) {
      if (getNickname() || hasAskedName()) {
        setNamePopupResolved(true);
        return;
      }
      const t = setTimeout(() => {
        setShowNamePopup(true);
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [hasBooted, aboutResolved, namePopupResolved]);

  // ── Jitter effect state (triggered by VOID.EXE) ─────────────────────────
  const [isJittering, setIsJittering] = useState(false);
  const [voidNotificationSent, setVoidNotificationSent] = useState(false);

  // ── Global Custom Event Listeners ─────────────────────────────────────────
  const handleReboot = useCallback(() => {
    sessionStorage.removeItem('curio_boot_completed');
    setIsStartOpen(false);
    setIsNotificationsOpen(false);
    setHasBooted(false);
  }, []);

  useEffect(() => {
    const handleShutdownEvent = () => {
      setIsStartOpen(false);
      setIsNotificationsOpen(false);
      setIsShutDown(true);
    };
    const handleWallpaperEvent = (e: Event) => {
      const customEvent = e as CustomEvent<WallpaperId>;
      if (customEvent.detail) {
        handleSelectWallpaper(customEvent.detail);
      }
    };

    // VOID.EXE awaken — push notification + mark
    const handleVoidAwoken = (e: Event) => {
      const detail = (e as CustomEvent).detail as { silent?: boolean } | undefined;
      if (!detail?.silent && !voidNotificationSent) {
        setVoidNotificationSent(true);
        setNotifications((prev) => {
          const alreadyHas = prev.some((n) => n.id === 'void-awoken');
          if (alreadyHas) return prev;
          return [
            {
              id: 'void-awoken',
              title: '⚠ VOID.EXE — Containment Breach',
              message: 'VOID.EXE has noticed you. The process has leaked outside its sandbox. Proceed with caution.',
              time: 'Just now',
              read: false,
              type: 'alert' as const,
            },
            ...prev,
          ];
        });
      }
    };

    // Desktop jitter — shake windows for ~400ms
    const handleJitter = () => {
      setIsJittering(true);
      setTimeout(() => setIsJittering(false), 500);
    };

    window.addEventListener('curio:reboot', handleReboot);
    window.addEventListener('curio:shutdown', handleShutdownEvent);
    window.addEventListener('curio:wallpaper', handleWallpaperEvent as EventListener);
    window.addEventListener('curio:void-awoken', handleVoidAwoken);
    window.addEventListener('curio:void-jitter', handleJitter);

    return () => {
      window.removeEventListener('curio:reboot', handleReboot);
      window.removeEventListener('curio:shutdown', handleShutdownEvent);
      window.removeEventListener('curio:wallpaper', handleWallpaperEvent as EventListener);
      window.removeEventListener('curio:void-awoken', handleVoidAwoken);
      window.removeEventListener('curio:void-jitter', handleJitter);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleReboot, voidNotificationSent]);

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const greetingInfo = getTimeBasedGreeting();
    return [
      {
        id: '1',
        title: greetingInfo.greeting,
        message: `${greetingInfo.subtitle} Welcome to Curio.OS!`,
        time: 'Just now',
        read: false,
        type: 'heart',
      },
      {
        id: '2',
        title: 'Secret Archive Detected',
        message: "Can you pass Administrator Subbu's sincerity compliment filter? (Hint: >85%)",
        time: '1m ago',
        read: false,
        type: 'alert',
      },
      {
        id: '3',
        title: 'Aesthetic Sound Synthesizer',
        message: 'Web Audio API chimes are active. Click the speaker icon to toggle.',
        time: '2m ago',
        read: false,
        type: 'info',
      },
    ];
  });



  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.enabled = next;
  };

  const hasUnread = notifications.some((n) => !n.read);
  const triggerSubbuDisappointedRef = useRef<(() => void) | null>(null);
  const isLoginSequenceResolved = hasBooted && aboutResolved;

  const handleDesktopClick = () => {
    if (isStartOpen) setIsStartOpen(false);
    if (isNotificationsOpen) setIsNotificationsOpen(false);
  };

  return (
    <div
      className="w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none relative"
      onClick={handleDesktopClick}
      style={
        isJittering
          ? {
              transform: `translate(${Math.random() * 8 - 4}px, ${Math.random() * 6 - 3}px)`,
              transition: 'transform 0.05s',
            }
          : { transition: 'transform 0.2s' }
      }
    >
      {isShutDown ? (
        <div
          onClick={() => {
            setIsShutDown(false);
            handleReboot();
          }}
          className="w-full h-full bg-black flex flex-col items-center justify-center cursor-pointer select-none text-center px-4 font-mono z-50"
        >
          <div className="w-16 h-16 rounded-full border-2 border-amber-500/40 flex items-center justify-center mb-6 animate-pulse">
            <span className="text-amber-400 text-2xl font-bold">⏻</span>
          </div>
          <p className="text-amber-500 text-lg sm:text-xl font-bold tracking-widest uppercase mb-2">
            It is now safe to turn off your computer.
          </p>
          <p className="text-slate-500 text-xs sm:text-sm tracking-wider mt-2">
            Curio.OS system halted.
          </p>
          <div className="mt-8 px-4 py-2 rounded-full border border-pink-500/30 bg-pink-950/20 text-pink-300 text-xs animate-bounce">
            Click anywhere to restart ⟳
          </div>
        </div>
      ) : !hasBooted ? (
        <BootSequence onComplete={() => setHasBooted(true)} />
      ) : (
        <>
          <Desktop
            currentWallpaper={currentWallpaper}
            onSelectWallpaper={handleSelectWallpaper}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onReboot={handleReboot}
            isJittering={isJittering}
          />

          <StartMenu
            isOpen={isStartOpen}
            onClose={() => setIsStartOpen(false)}
            onReboot={handleReboot}
          />

          <NotificationCenter
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            notifications={notifications}
            onClearAll={() => setNotifications([])}
            onDismiss={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
          />


          <Taskbar
            isStartOpen={isStartOpen}
            onToggleStart={() => {
              setIsStartOpen(!isStartOpen);
              if (isNotificationsOpen) setIsNotificationsOpen(false);
            }}
            isNotificationsOpen={isNotificationsOpen}
            onToggleNotifications={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              if (isStartOpen) setIsStartOpen(false);
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            }}
            hasUnreadNotifications={hasUnread}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            isVoidAwoken={isVoidAwoken}
          />

          {/* 35s standalone identity popup */}
          {showNamePopup && (
            <NamePopup
              onDismissForSession={() => {
                setShowNamePopup(false);
                setNamePopupResolved(true);
              }}
              onStayAnonymous={() => triggerSubbuDisappointedRef.current?.()}
            />
          )}

          {/* Reusable top-center notification queue */}
          {hasBooted && (
            <NotificationManager
              isLoginSequenceResolved={isLoginSequenceResolved}
              onRegisterTriggerSubbuDisappointed={(trigger) => {
                triggerSubbuDisappointedRef.current = trigger;
              }}
              onAddNotification={(notif) => {
                setNotifications((prev) => [notif, ...prev]);
              }}
            />
          )}

          {/* Desktop Right-Rail Widgets (GitHub + About notch below it, well below notifications, hidden <1000px) */}
          <div
            className="hidden min-[1000px]:flex flex-col gap-3.5 fixed right-6 z-[5] w-[332px]"
            style={{ top: 'var(--curio-notif-reserved, 144px)' }}
          >
            <GitHubWidget size="large" weeksCount={20} />
            <AboutWidget variant="desktop" onOpen={() => setIsAboutOpen(true)} />
          </div>

          {/* About Intro Card */}
          <AboutCard
            isOpen={isAboutOpen}
            onClose={handleCloseAbout}
            onSeeProjects={handleAboutSeeProjects}
          />

          {/* VOID leak overlay — subtle red vignette when awoken */}
          {isVoidAwoken && (
            <div
              className="pointer-events-none fixed inset-0 z-[999]"
              style={{
                background: 'radial-gradient(ellipse at center, transparent 60%, rgba(244,63,94,0.08) 100%)',
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

// ── Desktop Shell — wraps WindowManagerProvider + untouched desktop tree ────
export function DesktopShell() {
  return (
    <WindowManagerProvider>
      <CurioShell />
    </WindowManagerProvider>
  );
}

export default DesktopShell;
