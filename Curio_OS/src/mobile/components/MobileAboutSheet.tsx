import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { aboutContent } from '../../data/aboutContent';
import { AboutAvatar } from '../../components/AboutAvatar';
import { MobileWallpaper } from './MobileWallpaper';
import type { WallpaperId } from '../../types/os';
import { sound } from '../../utils/sound';

interface MobileAboutSheetProps {
  isOpen: boolean;
  wallpaperId: WallpaperId;
  onClose: () => void;
  onSeeProjects: () => void;
}

export const MobileAboutSheet: React.FC<MobileAboutSheetProps> = ({
  isOpen,
  wallpaperId,
  onClose,
  onSeeProjects,
}) => {
  const [pageIndex, setPageIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const totalPages = aboutContent.pages.length;
  const isLastPage = pageIndex === totalPages - 1;

  // Reset to page 0 when opened and move focus into the dialog
  useEffect(() => {
    if (isOpen) {
      setPageIndex(0);
      setTimeout(() => headingRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Sync page/close with browser history so Android/iOS back steps back or closes
  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ mobileAbout: true }, '');

    const handlePop = () => {
      onClose();
    };
    window.addEventListener('popstate', handlePop);
    return () => {
      window.removeEventListener('popstate', handlePop);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const closeViaHistory = () => {
    sound.playClick();
    if (window.history.state?.mobileAbout) {
      window.history.back();
    } else {
      onClose();
    }
  };

  const handleContinue = () => {
    sound.playClick();
    if (isLastPage) {
      onSeeProjects();
    } else {
      setPageIndex((p) => Math.min(totalPages - 1, p + 1));
    }
  };

  const currentPage = aboutContent.pages[pageIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-about-heading"
      className="fixed inset-0 z-50 flex flex-col justify-between mobile-pt-safe mobile-pb-safe animate-mobile-sheet-up overflow-hidden"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (dx < -48 && pageIndex < totalPages - 1) {
          sound.playClick();
          setPageIndex((p) => p + 1);
        } else if (dx > 48 && pageIndex > 0) {
          sound.playClick();
          setPageIndex((p) => p - 1);
        }
      }}
    >
      {/* Reuse dusk/space wallpaper instead of flat black */}
      <MobileWallpaper id={wallpaperId} />

      {/* Top Navigation Row: Back chevron (pages 2 & 3) + Skip */}
      <div className="relative z-10 px-4 pt-3 flex items-center justify-between min-h-[48px]">
        <div>
          {pageIndex > 0 && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setPageIndex((p) => Math.max(0, p - 1));
              }}
              aria-label="Previous page"
              className="min-w-[44px] min-h-[44px] flex items-center justify-start text-slate-200 active:scale-[0.95]"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={closeViaHistory}
          className="min-w-[44px] min-h-[44px] px-2 text-sm font-medium text-slate-300 active:text-white"
        >
          Skip
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-7 space-y-6 max-w-md mx-auto w-full">
        <AboutAvatar className="w-24 h-24 rounded-2xl" initialsClassName="text-3xl" />

        <div key={pageIndex} className="space-y-4 animate-mobile-slide-in">
          <h2
            id="mobile-about-heading"
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-3xl font-semibold text-slate-400 leading-tight focus:outline-none"
          >
            {currentPage.title ? (
              <span className="text-white font-bold">{currentPage.title}</span>
            ) : (
              <>
                {aboutContent.headline.lead}
                <span className="text-white font-bold">{aboutContent.headline.emphasis}</span>
                {aboutContent.headline.end}
              </>
            )}
          </h2>

          <div className="space-y-3.5 text-[17px] leading-[1.5] text-slate-200 font-sans">
            {currentPage.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Dots + CTA */}
      <div className="relative z-10 px-6 pb-6 space-y-5 max-w-md mx-auto w-full">
        {/* Page dots */}
        <div className="flex items-center justify-center gap-2" aria-hidden="true">
          {aboutContent.pages.map((_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-all duration-200 ${
                idx === pageIndex ? 'w-5 bg-pink-400' : 'w-2 bg-slate-500/60'
              }`}
            />
          ))}
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full min-h-[50px] rounded-2xl bg-violet-600 active:scale-[0.97] text-white font-medium text-base shadow-lg transition-transform"
          >
            {isLastPage ? aboutContent.primaryCta.label : 'Continue'}
          </button>

          {isLastPage && (
            <button
              type="button"
              onClick={closeViaHistory}
              className="w-full min-h-[44px] text-sm text-slate-300 active:text-white"
            >
              Just look around
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
