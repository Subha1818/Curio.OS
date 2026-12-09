import React, { useState } from 'react';
import type { WallpaperId } from '../../types/os';
import { WALLPAPERS } from '../../data/wallpapers';
import { sound } from '../../utils/sound';
import { Check, Volume2, Sparkles } from 'lucide-react';

interface MobileSettingsAppProps {
  currentWallpaper: WallpaperId;
  onSelectWallpaper: (id: WallpaperId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const MobileSettingsApp: React.FC<MobileSettingsAppProps> = ({
  currentWallpaper,
  onSelectWallpaper,
  soundEnabled,
  onToggleSound,
}) => {
  const [animations, setAnimations] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('curio_theme_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.animations === 'boolean') return parsed.animations;
      }
    } catch { /* ignore */ }
    return true;
  });

  const handleToggleAnimations = () => {
    const next = !animations;
    setAnimations(next);
    sound.playClick();
    try {
      const saved = localStorage.getItem('curio_theme_settings');
      const existing = saved ? JSON.parse(saved) : {};
      localStorage.setItem(
        'curio_theme_settings',
        JSON.stringify({ ...existing, animations: next })
      );
      window.dispatchEvent(
        new CustomEvent('curio_theme_changed', { detail: { animations: next } })
      );
    } catch { /* ignore */ }
  };

  return (
    <div className="p-4 space-y-6 pb-8">
      {/* Wallpaper Picker */}
      <section className="space-y-3">
        <h2 className="font-display font-semibold text-base text-slate-100 px-1">
          Wallpaper
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {WALLPAPERS.map((wp) => {
            const active = currentWallpaper === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectWallpaper(wp.id);
                }}
                className={`relative rounded-2xl overflow-hidden border text-left active:scale-[0.97] transition-transform ${
                  active
                    ? 'border-violet-400 ring-2 ring-violet-400/30'
                    : 'border-white/10'
                }`}
              >
                <div className={`h-24 w-full bg-gradient-to-br ${wp.previewGradient} relative`}>
                  {wp.layers[0] && (
                    <img
                      src={wp.layers[0]}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover opacity-80"
                    />
                  )}
                  {active && (
                    <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-2.5 bg-slate-900">
                  <p className="text-xs font-medium text-slate-100 truncate">{wp.name}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* System Toggles */}
      <section className="space-y-2.5">
        <h2 className="font-display font-semibold text-base text-slate-100 px-1">
          Preferences
        </h2>
        <div className="rounded-2xl bg-slate-900 border border-white/10 divide-y divide-white/10 overflow-hidden">
          <button
            type="button"
            onClick={handleToggleAnimations}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 min-h-[56px]"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <span className="text-sm font-medium text-slate-100">Animations</span>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                animations ? 'bg-violet-600 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 min-h-[56px]"
          >
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-sky-400" />
              <span className="text-sm font-medium text-slate-100">System sounds</span>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                soundEnabled ? 'bg-sky-500 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
