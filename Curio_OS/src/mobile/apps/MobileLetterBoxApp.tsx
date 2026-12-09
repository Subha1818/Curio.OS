import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  apiGetLetters,
  apiPostLetter,
  apiDeleteLetter,
  apiLikeLetter,
  apiUnlikeLetter,
  type LetterItem,
} from '../../api/letterboxApi';
import { LETTERBOX_HINTS } from '../../data/letterboxHints';
import { sound } from '../../utils/sound';
import { getNickname, setNickname } from '../../utils/identity';
import { Heart, Share2, Trash2, Plus, Send } from 'lucide-react';
import { MobileBottomSheet } from '../components/MobileBottomSheet';

function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return 'recently';
  }
}

export const MobileLetterBoxApp: React.FC = () => {
  const [sortMode, setSortMode] = useState<'newest' | 'top'>('newest');
  const [letters, setLetters] = useState<LetterItem[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Composer sheet
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);

  // Name prompt sheet at send time
  const [nickname, setNicknameState] = useState<string | null>(getNickname());
  const [isNameSheetOpen, setIsNameSheetOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');

  // Ephemeral toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    sessionStorage.setItem('curio_letterbox_opened', 'true');
    const interval = setInterval(() => {
      setHintIndex((prev) => (prev + 1) % LETTERBOX_HINTS.length);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const fetchFeed = useCallback(
    async (sort: 'newest' | 'top', cursor?: number) => {
      if (cursor === undefined) setLoading(true);
      else setLoadingMore(true);

      const res = await apiGetLetters(sort, cursor, 15);
      if (res.letters) {
        if (cursor === undefined) setLetters(res.letters);
        else setLetters((prev) => [...prev, ...res.letters!]);
        setNextCursor(res.nextCursor ?? null);
      }
      setLoading(false);
      setLoadingMore(false);
    },
    []
  );

  useEffect(() => {
    fetchFeed(sortMode);
  }, [sortMode, fetchFeed]);

  const submitLetterWithAuthor = async (authorName: string) => {
    const trimmed = draftContent.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    sound.playClick();

    const res = await apiPostLetter(trimmed, authorName);
    setSubmitting(false);

    if (res.letter) {
      sound.playNotification();
      setLetters((prev) => [res.letter!, ...prev]);
      setDraftContent('');
      setIsComposeOpen(false);
      showToast('Letter dropped into the stream ✨');
    } else {
      sound.playAlert();
      showToast(res.error || 'Could not post letter.');
    }
  };

  const handleDropLetter = () => {
    if (!draftContent.trim() || submitting) return;
    const currentName = getNickname();
    if (!currentName) {
      setIsNameSheetOpen(true);
      return;
    }
    submitLetterWithAuthor(currentName);
  };

  const handleToggleLike = async (letter: LetterItem) => {
    sound.playClick();
    const optimisticLiked = !letter.likedByMe;
    setLetters((prev) =>
      prev.map((l) =>
        l.id === letter.id
          ? {
              ...l,
              likedByMe: optimisticLiked,
              likeCount: Math.max(0, l.likeCount + (optimisticLiked ? 1 : -1)),
            }
          : l
      )
    );

    const res = optimisticLiked
      ? await apiLikeLetter(letter.id)
      : await apiUnlikeLetter(letter.id);

    if (res.error) {
      // Revert on failure
      setLetters((prev) =>
        prev.map((l) => (l.id === letter.id ? letter : l))
      );
    }
  };

  const handleShare = async (letter: LetterItem) => {
    sound.playClick();
    const shareText = `${letter.username}: "${letter.content}" — Curio.OS LetterBox`;
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Copied letter to clipboard');
    } catch {
      showToast('Unable to copy');
    }
  };

  const handleDelete = async (letterId: number) => {
    sound.playClick();
    const res = await apiDeleteLetter(letterId);
    if (!res.error) {
      setLetters((prev) => prev.filter((l) => l.id !== letterId));
      showToast('Letter removed');
    }
  };

  return (
    <div className="relative min-h-full pb-24">
      {/* Pinned Sort Segmented Control */}
      <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900 border border-white/10">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSortMode('newest');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
              sortMode === 'newest'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-500/30'
                : 'text-slate-400'
            }`}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSortMode('top');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
              sortMode === 'top'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-500/30'
                : 'text-slate-400'
            }`}
          >
            Most liked
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900 border border-violet-400/40 text-xs text-slate-100 shadow-lg">
          {toast}
        </div>
      )}

      {/* Feed */}
      <div className="p-4 space-y-3">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading letters...</div>
        ) : letters.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No letters yet. Tap + to drop the first one!
          </div>
        ) : (
          letters.map((letter) => (
            <article
              key={letter.id}
              className="rounded-2xl bg-slate-900 border border-white/10 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-semibold text-sm text-white truncate">
                    {letter.username}
                  </span>
                  {letter.authorRank?.badge && (
                    <span className="text-xs shrink-0" title={letter.authorRank.title}>
                      {letter.authorRank.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500 shrink-0">
                  {formatRelativeTime(letter.createdAt)}
                </span>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                {letter.content}
              </p>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(letter)}
                    aria-label={letter.likedByMe ? 'Unlike letter' : 'Like letter'}
                    className={`min-w-[44px] min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium active:scale-[0.94] transition-transform ${
                      letter.likedByMe
                        ? 'text-pink-400 bg-pink-500/15'
                        : 'text-slate-400 bg-slate-800/50'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${letter.likedByMe ? 'fill-pink-400' : ''}`}
                    />
                    <span>{letter.likeCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(letter)}
                    aria-label="Share letter"
                    className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-400 bg-slate-800/50 active:scale-[0.94] transition-transform"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                {letter.canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(letter.id)}
                    aria-label="Delete letter"
                    className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-rose-400 active:scale-[0.94]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          ))
        )}

        {nextCursor !== null && (
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => fetchFeed(sortMode, nextCursor)}
            className="w-full min-h-[44px] rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300 font-medium"
          >
            {loadingMore ? 'Loading...' : 'Load older letters'}
          </button>
        )}
      </div>

      {/* Floating + Compose Button */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          setIsComposeOpen(true);
        }}
        aria-label="Write a letter"
        className="fixed right-5 bottom-6 z-30 w-14 h-14 rounded-full bg-violet-600 active:scale-[0.94] text-white shadow-[0_8px_24px_rgba(124,58,237,0.5)] flex items-center justify-center mobile-pb-safe transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Compose Bottom Sheet */}
      <MobileBottomSheet
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        title="Drop a letter"
      >
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300">
              Posting as{' '}
              <strong className="text-violet-300">{nickname || 'Mystery Visitor'}</strong>
            </span>
            <span className="text-xs text-slate-400">{draftContent.length}/300</span>
          </div>

          <textarea
            rows={4}
            maxLength={300}
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder={LETTERBOX_HINTS[hintIndex]}
            className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400 resize-none"
          />

          <button
            type="button"
            disabled={!draftContent.trim() || submitting}
            onClick={handleDropLetter}
            className="w-full min-h-[48px] rounded-xl bg-violet-600 disabled:opacity-45 active:scale-[0.97] text-white font-medium text-sm flex items-center justify-center gap-2 transition-transform"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Dropping...' : 'Drop letter'}
          </button>
        </div>
      </MobileBottomSheet>

      {/* Name Prompt Bottom Sheet (at send time) */}
      <MobileBottomSheet
        isOpen={isNameSheetOpen}
        onClose={() => setIsNameSheetOpen(false)}
        title="Before you send it... what should we call you?"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const chosen = nameInput.trim() || 'Mystery Visitor';
            setNickname(chosen);
            setNicknameState(chosen);
            setIsNameSheetOpen(false);
            submitLetterWithAuthor(chosen);
          }}
          className="space-y-4 pt-2"
        >
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your nickname"
            maxLength={24}
            autoFocus
            className="w-full min-h-[48px] px-4 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
          <div className="space-y-2">
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-violet-600 active:scale-[0.97] text-white font-medium text-sm"
            >
              Save &amp; drop letter
            </button>
            <button
              type="button"
              onClick={() => {
                setNickname('Mystery Visitor');
                setNicknameState('Mystery Visitor');
                setIsNameSheetOpen(false);
                submitLetterWithAuthor('Mystery Visitor');
              }}
              className="w-full min-h-[44px] text-xs text-slate-400"
            >
              Stay anonymous
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
};
