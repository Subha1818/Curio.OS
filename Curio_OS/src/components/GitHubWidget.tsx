import React, { useState, useEffect, useMemo } from 'react';
import { useAnimationsEnabled } from '../utils/useAnimations';

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivityData {
  username: string;
  total: number;
  weeks: ContributionDay[][];
  streak: number;
  lastPushAt?: string;
  fetchedAt?: string;
}

interface GitHubWidgetProps {
  isMobile?: boolean;
  weeksCount?: number;
  size?: 'compact' | 'default' | 'large';
  className?: string;
}

const VIOLET_LEVELS: Record<number, string> = {
  0: 'bg-violet-950/40',
  1: 'bg-violet-900/65',
  2: 'bg-violet-700/80',
  3: 'bg-violet-600/95',
  4: 'bg-violet-400',
};

function formatLastPush(iso?: string): string | null {
  if (!iso) return null;
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (Number.isNaN(diffSec) || diffSec < 0) return null;
  if (diffSec < 60) return 'last push just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `last push ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `last push ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `last push ${days}d ago`;
}

function formatTooltipDate(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function createEmptyWeeks(count: number): ContributionDay[][] {
  return Array.from({ length: count }, () =>
    Array.from({ length: 7 }, () => ({ date: '', count: 0, level: 0 as const }))
  );
}

export const GitHubWidget: React.FC<GitHubWidgetProps> = ({
  isMobile = false,
  weeksCount = isMobile ? 11 : 20,
  size = isMobile ? 'compact' : 'large',
  className = '',
}) => {
  const animationsEnabled = useAnimationsEnabled();
  const [data, setData] = useState<GitHubActivityData | null>(null);
  const [hoveredCell, setHoveredCell] = useState<ContributionDay | null>(null);

  useEffect(() => {
    let active = true;

    // 1. Load static snapshot immediately (cold-start safe)
    fetch('/data/github-snapshot.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((snap: GitHubActivityData | null) => {
        if (active && snap && Array.isArray(snap.weeks)) {
          setData(snap);
        }
      })
      .catch(() => { /* fallback to empty level-0 grid */ });

    // 2. Refresh from live backend with ~4s abort timeout
    const baseUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000';
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4000);

    fetch(`${baseUrl}/api/github`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((live: GitHubActivityData | null) => {
        if (active && live && Array.isArray(live.weeks)) {
          setData(live);
        }
      })
      .catch(() => { /* keep snapshot */ })
      .finally(() => clearTimeout(timeoutId));

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, []);

  const username = data?.username || 'Subha1818';
  const profileUrl = `https://github.com/${username}`;
  const total = data?.total ?? 0;
  const streak = data?.streak ?? 0;
  const lastPushLabel = useMemo(() => formatLastPush(data?.lastPushAt), [data?.lastPushAt]);

  const displayedWeeks = useMemo(() => {
    if (!data?.weeks || data.weeks.length === 0) {
      return createEmptyWeeks(weeksCount);
    }
    return data.weeks.slice(-weeksCount);
  }, [data?.weeks, weeksCount]);

  const lastWeekIdx = displayedWeeks.length - 1;
  const lastDayIdx = (displayedWeeks[lastWeekIdx]?.length ?? 1) - 1;

  const containerProps = isMobile
    ? {
        onClick: () => window.open(profileUrl, '_blank', 'noopener,noreferrer'),
        role: 'button' as const,
        tabIndex: 0,
      }
    : {};

  const cellSizeClass =
    size === 'compact'
      ? 'w-[8px] h-[8px] rounded-[2px]'
      : size === 'large'
        ? 'w-[12px] h-[12px] rounded-[3px]'
        : 'w-[10px] h-[10px] rounded-[3px]';

  const gapClass =
    size === 'compact'
      ? 'gap-[2.5px]'
      : size === 'large'
        ? 'gap-[3.5px]'
        : 'gap-[3px]';

  const padClass = size === 'compact' ? 'p-3' : size === 'large' ? 'p-4' : 'p-3.5';

  return (
    <div
      {...containerProps}
      className={`rounded-[20px] bg-slate-900/80 border border-white/10 shadow-xl ${padClass} select-none ${
        isMobile ? 'active:scale-[0.98] transition-transform cursor-pointer' : ''
      } ${className}`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-violet-300 transition-colors min-w-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4 text-violet-300 shrink-0"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
          <span className="truncate">@{username}</span>
        </a>

        <span className="text-[11px] text-slate-400 shrink-0">
          {total} this year
        </span>
      </div>

      {/* Heatmap Grid */}
      <div
        role="img"
        aria-label={`GitHub contributions for ${username}: ${total} contributions this year${
          streak > 0 ? `, ${streak} day streak` : ''
        }`}
        className={`relative flex items-start justify-between ${gapClass} overflow-hidden`}
        onMouseLeave={() => !isMobile && setHoveredCell(null)}
      >
        {displayedWeeks.map((week, wIdx) => (
          <div
            key={wIdx}
            className={`flex flex-col ${gapClass}`}
            style={
              animationsEnabled
                ? {
                    animation: 'fadeIn 240ms ease-out both',
                    animationDelay: `${wIdx * 18}ms`,
                  }
                : undefined
            }
          >
            {week.map((day, dIdx) => {
              const isToday = wIdx === lastWeekIdx && dIdx === lastDayIdx && Boolean(day.date);
              return (
                <div
                  key={`${wIdx}-${dIdx}`}
                  aria-hidden="true"
                  onMouseEnter={() => {
                    if (!isMobile && day.date) setHoveredCell(day);
                  }}
                  className={`${cellSizeClass} ${
                    VIOLET_LEVELS[day.level] ?? VIOLET_LEVELS[0]
                  } ${isToday ? 'ring-1 ring-pink-400' : ''}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / Hover Tooltip */}
      <div className="mt-2 min-h-[16px] flex items-center justify-between text-[11px] text-slate-400">
        {!isMobile && hoveredCell ? (
          <span className="text-violet-200 truncate">
            {hoveredCell.count} {hoveredCell.count === 1 ? 'contribution' : 'contributions'} on{' '}
            {formatTooltipDate(hoveredCell.date)}
          </span>
        ) : (
          <>
            <span>{streak > 0 ? `${streak} day streak` : ''}</span>
            {lastPushLabel && <span className="truncate">{lastPushLabel}</span>}
          </>
        )}
      </div>
    </div>
  );
};
