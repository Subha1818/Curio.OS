import React, { useEffect, useState } from 'react';
import { useAnimationsEnabled } from '../../utils/useAnimations';

interface MobileBootProps {
  onComplete: () => void;
}

export const MobileBoot: React.FC<MobileBootProps> = ({ onComplete }) => {
  const animationsEnabled = useAnimationsEnabled();
  const [phase, setPhase] = useState<'waking' | 'guide'>('waking');

  useEffect(() => {
    const guideTimer = setTimeout(() => setPhase('guide'), animationsEnabled ? 650 : 200);
    const doneTimer = setTimeout(() => {
      try {
        sessionStorage.setItem('curio_boot_completed', 'true');
      } catch { /* ignore */ }
      onComplete();
    }, animationsEnabled ? 1500 : 400);

    return () => {
      clearTimeout(guideTimer);
      clearTimeout(doneTimer);
    };
  }, [animationsEnabled, onComplete]);

  const handleSkip = () => {
    try {
      sessionStorage.setItem('curio_boot_completed', 'true');
    } catch { /* ignore */ }
    onComplete();
  };

  return (
    <div
      onClick={handleSkip}
      role="button"
      tabIndex={0}
      aria-label="Tap anywhere to skip boot"
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center gap-4 px-6 text-center cursor-pointer"
    >
      <svg viewBox="0 0 64 64" className="w-16 h-16">
        <polygon points="14,24 20,8 30,20" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
        <polygon points="50,24 44,8 34,20" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
        <ellipse cx="32" cy="37" rx="22" ry="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="24" cy="35" r="2.6" fill="#1e293b" />
        <circle cx="40" cy="35" r="2.6" fill="#1e293b" />
        <path d="M28 43 Q32 46 36 43" stroke="#1e293b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>

      <p className="font-display font-medium text-base text-pink-200 transition-opacity duration-200">
        {phase === 'waking' ? 'Waking up...' : "✨ I'm your Guide ✨"}
      </p>

      <span className="text-xs text-slate-500">Tap anywhere to skip</span>
    </div>
  );
};
