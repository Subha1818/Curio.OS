import React from 'react';
import { socialsData } from '../../data/socialsData';
import { sound } from '../../utils/sound';
import { ExternalLink } from 'lucide-react';

export const MobileSocialsApp: React.FC = () => {
  return (
    <div className="p-4 grid grid-cols-2 gap-3 pb-8">
      {socialsData.map((profile) => {
        const isComingSoon = !profile.url || profile.url.trim() === '';
        return (
          <button
            key={profile.id}
            type="button"
            disabled={isComingSoon}
            onClick={() => {
              if (isComingSoon) return;
              sound.playClick();
              window.open(profile.url, '_blank', 'noopener,noreferrer');
            }}
            className={`text-left rounded-2xl p-4 border flex flex-col justify-between min-h-[128px] transition-transform ${
              isComingSoon
                ? 'bg-slate-900/50 border-slate-800/70 opacity-55'
                : 'bg-slate-900 border-white/10 active:scale-[0.96]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center p-2 border"
                style={{
                  backgroundColor: `${profile.accent}18`,
                  borderColor: `${profile.accent}35`,
                }}
              >
                <img
                  src={profile.logo}
                  alt={profile.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>

              {isComingSoon ? (
                <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                  Soon
                </span>
              ) : (
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              )}
            </div>

            <div className="mt-4">
              <p className="font-display font-semibold text-sm text-white truncate">
                {profile.name}
              </p>
              <p className="text-xs text-slate-400 truncate mt-0.5">{profile.handle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
