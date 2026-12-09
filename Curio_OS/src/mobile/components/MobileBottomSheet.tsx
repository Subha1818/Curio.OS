import React, { useRef, useState } from 'react';
import { sound } from '../../utils/sound';

interface MobileBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const MobileBottomSheet: React.FC<MobileBottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      setDragY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 80) {
      sound.playClick();
      setDragY(0);
      startYRef.current = null;
      onClose();
    } else {
      setDragY(0);
      startYRef.current = null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70"
      onClick={() => {
        sound.playClick();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Sheet'}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl bg-slate-900 border-t border-white/15 shadow-2xl animate-mobile-sheet-up flex flex-col max-h-[88dvh] mobile-pb-safe"
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragY === 0 ? 'transform 180ms ease-out' : 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div
          className="pt-3 pb-2 flex flex-col items-center cursor-grab touch-none shrink-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-10 h-1.5 rounded-full bg-slate-600" />
          {title && (
            <h2 className="mt-3 px-5 text-base font-display font-semibold text-slate-100 w-full text-left">
              {title}
            </h2>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto mobile-scroll px-5 pb-5">
          {children}
        </div>
      </div>
    </div>
  );
};
