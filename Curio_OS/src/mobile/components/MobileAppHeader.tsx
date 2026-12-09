import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { sound } from '../../utils/sound';

interface MobileAppHeaderProps {
  title: string;
  backLabel: string;
  onBack: () => void;
  rightAction?: React.ReactNode;
}

export const MobileAppHeader: React.FC<MobileAppHeaderProps> = ({
  title,
  backLabel,
  onBack,
  rightAction,
}) => {
  return (
    <header className="shrink-0 bg-slate-950/85 backdrop-blur-md border-b border-white/10 mobile-pt-safe z-20">
      <div className="h-12 px-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="min-w-[44px] min-h-[44px] px-2 flex items-center gap-0.5 text-violet-300 active:text-violet-200 active:scale-[0.96] transition-all rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          aria-label={`Back to ${backLabel}`}
        >
          <ChevronLeft className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium truncate max-w-[90px]">{backLabel}</span>
        </button>

        <h1 className="font-display font-semibold text-base text-slate-100 truncate text-center flex-1">
          {title}
        </h1>

        <div className="min-w-[44px] min-h-[44px] flex items-center justify-end pr-1">
          {rightAction}
        </div>
      </div>
    </header>
  );
};
