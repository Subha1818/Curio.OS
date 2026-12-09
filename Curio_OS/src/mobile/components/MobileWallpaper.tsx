import React, { useEffect, useRef, useState, useMemo } from 'react';
import type { WallpaperId } from '../../types/os';
import { getWallpaperConfig } from '../../data/wallpapers';
import { useAnimationsEnabled } from '../../utils/useAnimations';
import { useVoid } from '../../context/VoidContext';

interface MobileWallpaperProps {
  id: WallpaperId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
  len?: number;
}

export const MobileWallpaper: React.FC<MobileWallpaperProps> = ({ id }) => {
  const animationsEnabled = useAnimationsEnabled();
  const { isVoidAwoken } = useVoid();
  const [isGlitching, setIsGlitching] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const isTabVisibleRef = useRef(true);

  const config = useMemo(() => getWallpaperConfig(id), [id]);

  useEffect(() => {
    const handleVoidGlitch = () => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 650);
    };
    window.addEventListener('curio:void-awoken', handleVoidGlitch);
    return () => window.removeEventListener('curio:void-awoken', handleVoidGlitch);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      isTabVisibleRef.current = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (!animationsEnabled || config.effect === 'none') {
      ctx.clearRect(0, 0, width, height);
      return () => window.removeEventListener('resize', handleResize);
    }

    // ~40% of desktop particle counts to save mobile battery
    const particles: Particle[] = [];
    if (config.effect === 'fireflies') {
      for (let i = 0; i < 18; i++) {
        particles.push({
          x: Math.random() * width,
          y: height * 0.45 + Math.random() * (height * 0.5),
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(Math.random() * 0.35 + 0.15),
          size: Math.random() * 2 + 1,
          alpha: Math.random() * 0.75 + 0.25,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.02 + 0.012,
          color: Math.random() > 0.4 ? '250, 204, 21' : '192, 132, 252',
        });
      }
    } else if (config.effect === 'rain') {
      for (let i = 0; i < 54; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: -1.6,
          vy: Math.random() * 11 + 16,
          size: Math.random() * 1.4 + 0.8,
          alpha: Math.random() * 0.35 + 0.15,
          phase: 0,
          speed: 1,
          len: Math.random() * 20 + 14,
          color: '34, 211, 238',
        });
      }
    } else if (config.effect === 'petals') {
      for (let i = 0; i < 22; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.random() * 0.8 + 0.4,
          vy: Math.random() * 0.8 + 0.5,
          size: Math.random() * 3 + 2.2,
          alpha: Math.random() * 0.45 + 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.02 + 0.012,
          color: Math.random() > 0.4 ? '244, 114, 182' : '251, 207, 232',
        });
      }
    } else if (config.effect === 'stars') {
      for (let i = 0; i < 34; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.9,
          vx: 0,
          vy: 0,
          size: Math.random() * 1.8 + 0.8,
          alpha: Math.random() * 0.7 + 0.2,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.025 + 0.01,
          color: Math.random() > 0.3 ? '224, 231, 255' : '244, 114, 182',
        });
      }
    }

    const render = () => {
      if (isTabVisibleRef.current) {
        ctx.clearRect(0, 0, width, height);

        if (config.effect === 'fireflies') {
          particles.forEach((p) => {
            p.phase += p.speed;
            p.x += Math.sin(p.phase) * 0.5 + p.vx;
            p.y += p.vy;
            if (p.y < -10) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            const glow = Math.max(0.15, Math.sin(p.phase * 2) * 0.5 + 0.5);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color}, ${p.alpha * glow})`;
            ctx.fill();
          });
        } else if (config.effect === 'rain') {
          ctx.lineCap = 'round';
          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > height) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x < 0) p.x = width;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx, p.y + (p.len || 18));
            ctx.strokeStyle = `rgba(${p.color}, ${p.alpha})`;
            ctx.lineWidth = p.size;
            ctx.stroke();
          });
        } else if (config.effect === 'petals') {
          particles.forEach((p) => {
            p.phase += p.speed;
            p.x += p.vx + Math.sin(p.phase) * 0.4;
            p.y += p.vy;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            if (p.x > width + 10) p.x = -10;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.phase);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
            ctx.fill();
            ctx.restore();
          });
        } else if (config.effect === 'stars') {
          particles.forEach((p) => {
            p.phase += p.speed;
            const twinkle = Math.sin(p.phase) * 0.4 + 0.6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color}, ${p.alpha * twinkle})`;
            ctx.fill();
          });
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [animationsEnabled, config.effect]);

  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden bg-slate-950 ${
        isGlitching ? 'animate-pulse hue-rotate-90 contrast-150' : ''
      }`}
    >
      {/* Base gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b ${config.previewGradient}`} />

      {/* Wallpaper pixel-art layers */}
      {config.layers.map((layerSrc, idx) => (
        <img
          key={layerSrc}
          src={layerSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: idx === 0 ? 0.9 : 0.85,
            imageRendering: 'pixelated',
          }}
        />
      ))}

      {/* Soft dark gradient scrim behind icon grid so labels remain readable on bright/pink wallpapers */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(2,6,23,0.45) 0%, rgba(2,6,23,0.52) 60%, rgba(2,6,23,0.72) 100%)',
        }}
      />

      {/* Ambient particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Subtle VOID leak tint */}
      {isVoidAwoken && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 55%, rgba(244, 63, 94, 0.14) 100%)',
          }}
        />
      )}
    </div>
  );
};
