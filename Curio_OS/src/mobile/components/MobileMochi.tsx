import React, { useState, useEffect } from 'react';
import { sound } from '../../utils/sound';

interface SparkParticle {
  id: number;
  offsetX: number;
  symbol: string;
}

export const MobileMochi: React.FC = () => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [particles, setParticles] = useState<SparkParticle[]>([]);

  // Gentle idle blink loop
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  const handleTap = () => {
    sound.playChime();
    const id = Date.now() + Math.random();
    const symbol = Math.random() > 0.45 ? '♥' : '✨';
    const offsetX = (Math.random() - 0.5) * 24;
    setParticles((prev) => [...prev, { id, offsetX, symbol }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  };

  return (
    <div className="relative flex items-center justify-center h-[56px]">
      {/* Tiny reaction particles (no speech bubbles or name labels) */}
      {particles.map((p) => (
        <span
          key={p.id}
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 text-pink-300 text-sm animate-bounce"
          style={{ transform: `translateX(${p.offsetX}px)` }}
        >
          {p.symbol}
        </span>
      ))}

      <button
        type="button"
        onClick={handleTap}
        aria-label="Pet Mochi"
        className="w-14 h-14 flex items-center justify-center rounded-full active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
      >
        <svg viewBox="0 0 64 64" className="w-12 h-12 drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]">
          {/* Ears */}
          <polygon points="14,24 20,8 30,20" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
          <polygon points="50,24 44,8 34,20" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
          <polygon points="18,21 21,12 27,19" fill="#fbcfe8" />
          <polygon points="46,21 43,12 37,19" fill="#fbcfe8" />
          {/* Head/Body */}
          <ellipse cx="32" cy="37" rx="22" ry="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          {/* Cheeks */}
          <ellipse cx="19" cy="40" rx="3.5" ry="2" fill="#f9a8d4" opacity="0.7" />
          <ellipse cx="45" cy="40" rx="3.5" ry="2" fill="#f9a8d4" opacity="0.7" />
          {/* Eyes */}
          {isBlinking ? (
            <>
              <path d="M21 35 Q24 37 27 35" stroke="#1e293b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <path d="M37 35 Q40 37 43 35" stroke="#1e293b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="24" cy="35" r="2.6" fill="#1e293b" />
              <circle cx="40" cy="35" r="2.6" fill="#1e293b" />
              <circle cx="24.8" cy="34" r="0.8" fill="#ffffff" />
              <circle cx="40.8" cy="34" r="0.8" fill="#ffffff" />
            </>
          )}
          {/* Nose & Mouth */}
          <path d="M30 39 L34 39 L32 41.5 Z" fill="#f472b6" />
          <path d="M28 43 Q32 46 36 43" stroke="#1e293b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
};
