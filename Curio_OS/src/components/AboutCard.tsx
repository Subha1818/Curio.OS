import React, { useEffect, useRef } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { aboutContent } from '../data/aboutContent';
import { AboutAvatar } from './AboutAvatar';
import { useAnimationsEnabled } from '../utils/useAnimations';
import { sound } from '../utils/sound';

interface AboutCardProps {
  isOpen: boolean;
  onClose: () => void;
  onSeeProjects: () => void;
}

export const AboutCard: React.FC<AboutCardProps> = ({
  isOpen,
  onClose,
  onSeeProjects,
}) => {
  const animationsEnabled = useAnimationsEnabled();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        sound.playClick();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[900] bg-black/65 flex items-center justify-center p-6"
      onClick={() => {
        sound.playClick();
        onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-dialog-heading"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-[620px] rounded-2xl bg-[#0d111c] border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.75)] p-7 focus:outline-none ${
          animationsEnabled ? 'animate-in fade-in zoom-in-95 duration-200' : ''
        }`}
      >
        {/* Subtle top hairline */}
        <div className="absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

        {/* Close X */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          aria-label="Close about card"
          className="absolute top-5 right-5 w-8 h-8 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row items-stretch gap-7">
          {/* Portrait Photo */}
          <AboutAvatar
            className="w-32 h-36 sm:w-40 sm:h-48 rounded-2xl self-center sm:self-start"
            initialsClassName="text-4xl"
          />

          {/* Editorial Bio */}
          <div className="flex-1 min-w-0 flex flex-col justify-between space-y-4 pr-3">
            <div className="space-y-1.5">
              <h2
                id="about-dialog-heading"
                className="font-display text-3xl font-semibold text-slate-400 leading-tight"
              >
                {aboutContent.headline.lead}
                <span className="text-white font-bold">{aboutContent.headline.emphasis}</span>
                {aboutContent.headline.end}
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                Kolkata, India · Full-Stack &amp; CSE &apos;28
              </p>
            </div>

            <div className="space-y-3 text-[15px] text-slate-300 leading-relaxed font-sans">
              {aboutContent.desktopParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSeeProjects();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <span>{aboutContent.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
