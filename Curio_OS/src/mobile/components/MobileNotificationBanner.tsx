import React, { useRef, useState } from 'react';
import type { AppId } from '../../types/os';
import { sound } from '../../utils/sound';

export interface MobileBannerData {
  id: 'files-nudge' | 'letterbox-nudge';
  text: string;
  targetApp: AppId;
}

interface MobileNotificationBannerProps {
  banner: MobileBannerData | null;
  onTap: (appId: AppId) => void;
  onDismiss: () => void;
}

export const MobileNotificationBanner: React.FC<MobileNotificationBannerProps> = ({
  banner,
  onTap,
  onDismiss,
}) => {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);

  if (!banner) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-40 px-4 pt-2 mobile-pt-safe pointer-events-none flex justify-center">
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onTap(banner.targetApp);
        }}
        onTouchStart={(e) => {
          startYRef.current = e.touches[0].clientY;
        }}
        onTouchMove={(e) => {
          if (startYRef.current === null) return;
          const dy = e.touches[0].clientY - startYRef.current;
          if (dy < 0) setDragY(dy);
        }}
        onTouchEnd={() => {
          if (dragY < -28) {
            setDragY(0);
            startYRef.current = null;
            onDismiss();
          } else {
            setDragY(0);
            startYRef.current = null;
          }
        }}
        style={{
          transform: dragY < 0 ? `translateY(${dragY}px)` : undefined,
        }}
        className="pointer-events-auto w-full max-w-md h-11 px-4 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-white/15 shadow-xl flex items-center justify-center animate-mobile-banner-down active:scale-[0.98] transition-transform"
      >
        <span className="text-[13px] font-medium text-slate-100 truncate">
          {banner.text}
        </span>
      </button>
    </div>
  );
};
