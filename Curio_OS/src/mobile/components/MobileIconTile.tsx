import React from 'react';
import {
  Terminal,
  Folder,
  FolderCode,
  Music,
  FileText,
  Settings,
  Skull,
  MessagesSquare,
  Share2,
  Cpu,
  Briefcase,
  ArrowUpRight,
} from 'lucide-react';
import { LetterBoxIcon } from '../../components/icons/LetterBoxIcon';
import { AboutAvatar } from '../../components/AboutAvatar';
import type { AppRegistryEntry } from '../../data/appRegistry';
import { sound } from '../../utils/sound';

interface MobileIconTileProps {
  entry: AppRegistryEntry;
  hasNewActivity?: boolean;
  isJittering?: boolean;
  showLabel?: boolean;
  size?: 'grid' | 'dock';
  onOpen: (entry: AppRegistryEntry) => void;
}

function renderMobileGlyph(iconName: string) {
  switch (iconName) {
    case 'Terminal':
      return <Terminal className="w-7 h-7 text-pink-400" />;
    case 'Folder':
      return <Folder className="w-7 h-7 text-amber-400" />;
    case 'FolderCode':
    case 'Projects':
      return <FolderCode className="w-7 h-7 text-cyan-400" />;
    case 'Music':
      return <Music className="w-7 h-7 text-purple-400" />;
    case 'LetterBox':
      return <LetterBoxIcon className="w-7 h-7" animated={false} />;
    case 'FileText':
      return <FileText className="w-7 h-7 text-indigo-400" />;
    case 'Briefcase':
    case 'Resume':
      return <Briefcase className="w-7 h-7 text-rose-400" />;
    case 'About':
      return <AboutAvatar className="w-9 h-9 rounded-xl" initialsClassName="text-base" />;
    case 'Settings':
      return <Settings className="w-7 h-7 text-sky-400" />;
    case 'Skull':
      return <Skull className="w-7 h-7 text-rose-500" />;
    case 'Share2':
      return <Share2 className="w-7 h-7 text-cyan-400" />;
    case 'Cpu':
      return <Cpu className="w-7 h-7 text-emerald-400" />;
    case 'MessagesSquare':
    case 'LetsConnect':
    case 'Mail':
    case 'Gmail':
      return <MessagesSquare className="w-7 h-7 text-emerald-400" />;
    default:
      return <Terminal className="w-7 h-7 text-pink-400" />;
  }
}

export const MobileIconTile: React.FC<MobileIconTileProps> = ({
  entry,
  hasNewActivity = false,
  isJittering = false,
  showLabel = true,
  size = 'grid',
  onOpen,
}) => {
  const label = entry.mobileLabel ?? entry.title;
  const tileDimensions = size === 'dock' ? 'w-14 h-14 rounded-2xl' : 'w-[60px] h-[60px] rounded-2xl';

  return (
    <button
      type="button"
      onClick={() => {
        sound.playClick();
        onOpen(entry);
      }}
      aria-label={entry.title}
      className={`group flex flex-col items-center justify-start gap-1.5 min-w-[44px] min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-2xl transition-transform duration-150 active:scale-[0.96] ${
        isJittering ? 'animate-mobile-jitter' : ''
      }`}
    >
      <div
        className={`relative ${tileDimensions} flex items-center justify-center bg-slate-900/80 border border-white/15 shadow-lg transition-all duration-150 group-active:border-white/40`}
        style={{
          boxShadow: `0 6px 18px rgba(2, 6, 23, 0.55), inset 0 1px 0 rgba(255,255,255,0.08)`,
        }}
      >
        {/* Active press glow */}
        <span
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-active:opacity-100 transition-opacity duration-150"
          style={{
            boxShadow: `0 0 20px ${entry.accentGlow}`,
            background: `radial-gradient(circle, ${entry.accentGlow} 0%, transparent 72%)`,
          }}
        />

        <span className="relative z-10">{renderMobileGlyph(entry.iconName)}</span>

        {/* DANGER badge on VOID.EXE */}
        {entry.badge && (
          <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold tracking-wide shadow-md border border-rose-300/40 leading-none">
            {entry.badge}
          </span>
        )}

        {/* New-activity dot on LetterBox */}
        {hasNewActivity && (
          <span
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-pink-500 border-2 border-slate-950 shadow-[0_0_8px_rgba(236,72,153,0.9)]"
            aria-hidden="true"
          />
        )}

        {/* Shortcut arrow badge */}
        {entry.isShortcut && (
          <span
            className="absolute -bottom-1 -left-1 w-4 h-4 rounded-md bg-slate-950/95 border border-cyan-400/50 flex items-center justify-center shadow"
            aria-hidden="true"
          >
            <ArrowUpRight className="w-2.5 h-2.5 text-cyan-300" />
          </span>
        )}
      </div>

      {showLabel && (
        <span
          className="w-full max-w-[74px] truncate text-center text-[12px] font-medium text-slate-100 leading-tight"
          style={{
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.9)',
          }}
        >
          {label}
        </span>
      )}
    </button>
  );
};
