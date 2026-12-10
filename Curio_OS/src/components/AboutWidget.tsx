import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AboutAvatar } from './AboutAvatar';
import { sound } from '../utils/sound';

interface AboutWidgetProps {
  variant?: 'desktop' | 'mobile';
  onOpen: () => void;
  className?: string;
}

export const AboutWidget: React.FC<AboutWidgetProps> = ({
  variant = 'desktop',
  onOpen,
  className = '',
}) => {
  if (variant === 'mobile') {
    return (
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onOpen();
        }}
        aria-label="Open About Subbu"
        className={`rounded-[20px] bg-slate-900/80 border border-white/10 shadow-xl p-3 flex flex-col justify-between text-left active:scale-[0.97] transition-transform min-h-[118px] ${className}`}
      >
        <div className="flex items-start justify-between gap-2">
          <AboutAvatar className="w-11 h-11 rounded-xl" initialsClassName="text-lg" />
          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
        </div>
        <div className="mt-2.5 min-w-0">
          <p className="font-display font-semibold text-sm text-white truncate">Subbu</p>
          <p className="text-[11px] text-slate-400 truncate">About me</p>
        </div>
      </button>
    );
  }

  // Desktop compact notch/widget below GitHub widget
  return (
    <button
      type="button"
      onClick={() => {
        sound.playClick();
        onOpen();
      }}
      aria-label="Open About Subbu"
      className={`group w-full rounded-[20px] bg-slate-900/80 hover:bg-slate-900/95 border border-white/10 hover:border-white/20 shadow-xl p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer ${className}`}
    >
      <AboutAvatar className="w-12 h-12 rounded-xl" initialsClassName="text-lg" />
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-sm text-white truncate">
          hey, I&apos;m Subbu
        </p>
        <p className="text-xs text-slate-400 truncate mt-0.5">
          Full-stack dev · Kolkata
        </p>
      </div>
      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-violet-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
    </button>
  );
};
