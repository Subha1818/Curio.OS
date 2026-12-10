import React from 'react';
import { useMusic } from '../../context/MusicContext';
import { sound } from '../../utils/sound';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
} from 'lucide-react';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const MobileMusicApp: React.FC = () => {
  const {
    tracks,
    currentTrackIndex,
    currentTrack,
    isPlaying,
    volume,
    isMuted,
    currentTime,
    duration,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    setVolume,
    toggleMute,
    seek,
  } = useMusic();

  return (
    <div className="p-4 space-y-6 pb-8">
      {/* Artwork */}
      <div className="w-full max-w-[260px] mx-auto aspect-square rounded-3xl bg-slate-900 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center relative">
        {currentTrack?.coverArt ? (
          <img
            src={
              currentTrack.coverArt.startsWith('/') || currentTrack.coverArt.startsWith('http')
                ? currentTrack.coverArt
                : `/tracks/${currentTrack.coverArt}`
            }
            alt={currentTrack.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/50 via-slate-900 to-pink-900/40 flex items-center justify-center">
            <Music className="w-16 h-16 text-purple-300" />
          </div>
        )}
      </div>

      {/* Title & Artist */}
      <div className="text-center space-y-1 px-2">
        <h2 className="font-display font-bold text-xl text-white truncate">
          {currentTrack?.title}
        </h2>
        <p className="text-sm text-slate-400 truncate">{currentTrack?.artist}</p>
      </div>

      {/* Draggable Progress Bar */}
      <div className="space-y-1.5 px-1">
        <input
          type="range"
          min={0}
          max={Math.max(1, duration)}
          value={Math.min(currentTime, duration)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Track progress"
          className="w-full accent-purple-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Main Transport Controls */}
      <div className="flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            prevTrack();
          }}
          aria-label="Previous track"
          className="min-w-[48px] min-h-[48px] rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-200 active:scale-[0.94] transition-transform"
        >
          <SkipBack className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            togglePlay();
          }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="w-16 h-16 rounded-full bg-purple-600 active:scale-[0.94] text-white flex items-center justify-center shadow-[0_0_24px_rgba(147,51,234,0.45)] transition-transform"
        >
          {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            nextTrack();
          }}
          aria-label="Next track"
          className="min-w-[48px] min-h-[48px] rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-200 active:scale-[0.94] transition-transform"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 px-2 py-2.5 rounded-2xl bg-slate-900 border border-white/10">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            toggleMute();
          }}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-300"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-5 h-5 text-slate-500" />
          ) : (
            <Volume2 className="w-5 h-5 text-purple-400" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="flex-1 accent-purple-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Track List */}
      <div className="space-y-2">
        <h3 className="font-display font-semibold text-sm text-slate-300 px-1">
          Up next ({tracks.length})
        </h3>
        <div className="space-y-1.5">
          {tracks.map((track, idx) => {
            const active = idx === currentTrackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  playTrack(idx);
                }}
                className={`w-full text-left px-3.5 py-3 rounded-2xl border flex items-center justify-between gap-3 active:scale-[0.98] transition-transform min-h-[56px] ${
                  active
                    ? 'bg-purple-500/15 border-purple-500/40'
                    : 'bg-slate-900 border-white/10'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium truncate ${
                      active ? 'text-purple-200' : 'text-slate-100'
                    }`}
                  >
                    {track.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{track.artist}</p>
                </div>
                <span className="text-xs font-mono text-slate-500 shrink-0">
                  {track.duration}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
