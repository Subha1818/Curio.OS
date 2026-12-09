import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Zap,
  Mail,
  IndianRupee,
  Timer,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Brain,
} from 'lucide-react';
import { sound } from '../../utils/sound';
import { SECRET_FOLDER_PUZZLES, type SecretPuzzle } from '../../data/secretFolderPuzzles';

interface MemoryQuestion {
  prompt: string;
  expected: number;
}

function generateMemoryChallenge(): { numbers: number[]; questions: MemoryQuestion[] } {
  const nums: number[] = [];
  while (nums.length < 4) {
    const n = Math.floor(Math.random() * 89) + 10;
    if (!nums.includes(n)) nums.push(n);
  }
  const [n1, n2, n3, n4] = nums;
  const sorted = [...nums].sort((a, b) => a - b);

  const candidatePool: MemoryQuestion[] = [
    { prompt: 'What was the 1st number?', expected: n1 },
    { prompt: 'What was the 2nd number?', expected: n2 },
    { prompt: 'What was the 3rd number?', expected: n3 },
    { prompt: 'What was the 4th number?', expected: n4 },
    { prompt: 'What was the largest number?', expected: sorted[3] },
    { prompt: 'What was the smallest number?', expected: sorted[0] },
    { prompt: 'What was the 2nd largest number?', expected: sorted[2] },
    { prompt: 'What is the sum of the 1st and 3rd number?', expected: n1 + n3 },
    { prompt: 'What is the sum of the 2nd and 4th number?', expected: n2 + n4 },
    { prompt: 'What is the difference between largest and smallest?', expected: sorted[3] - sorted[0] },
  ];

  const shuffledQuestions = [...candidatePool].sort(() => Math.random() - 0.5).slice(0, 3);
  return { numbers: nums, questions: shuffledQuestions };
}

function shuffleWords(words: string[]): string[] {
  let shuffled = [...words];
  for (let i = 0; i < 10; i++) {
    shuffled = [...words].sort(() => Math.random() - 0.5);
    if (shuffled.join(' ').toLowerCase() !== words.join(' ').toLowerCase()) break;
  }
  return shuffled;
}

interface MobileSecretUnlockerProps {
  onUnlock: () => void;
  onMailSubbu: () => void;
  onDonate: () => void;
}

export const MobileSecretUnlocker: React.FC<MobileSecretUnlockerProps> = ({
  onUnlock,
  onMailSubbu,
  onDonate,
}) => {
  const [currentRound, setCurrentRound] = useState<1 | 2 | 3>(1);
  const [totalFailedAttempts, setTotalFailedAttempts] = useState(0);

  // Round 1
  const [round1Level, setRound1Level] = useState(1);
  const [isPlayingRound1, setIsPlayingRound1] = useState(true);
  const [round1Feedback, setRound1Feedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [round1Attempts, setRound1Attempts] = useState(0);
  const [round1Transition, setRound1Transition] = useState<{ success: boolean } | null>(null);

  const posRef = useRef(50);
  const dirRef = useRef(1);
  const needleElRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number | null>(null);

  // Round 2
  const [memoryData, setMemoryData] = useState(() => generateMemoryChallenge());
  const [memoryPhase, setMemoryPhase] = useState<'intro' | 'memorize' | 'question'>('intro');
  const [introCountdown, setIntroCountdown] = useState(3);
  const [memorizeTimeLeft, setMemorizeTimeLeft] = useState(5.0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [memoryAnswerInput, setMemoryAnswerInput] = useState('');
  const [memoryFailMessage, setMemoryFailMessage] = useState<string | null>(null);

  // Round 3
  const [puzzle, setPuzzle] = useState<SecretPuzzle>(() =>
    SECRET_FOLDER_PUZZLES[Math.floor(Math.random() * SECRET_FOLDER_PUZZLES.length)]
  );
  const [availableWords, setAvailableWords] = useState<{ id: string; word: string }[]>([]);
  const [selectedWords, setSelectedWords] = useState<{ id: string; word: string }[]>([]);
  const [scrambleFailNotice, setScrambleFailNotice] = useState<string | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const initRound3Words = (targetPuzzle: SecretPuzzle) => {
    const rawWords = targetPuzzle.answer.split(' ');
    const shuffled = shuffleWords(rawWords);
    setAvailableWords(shuffled.map((w, i) => ({ id: `${w}-${i}-${Date.now()}`, word: w })));
    setSelectedWords([]);
  };

  useEffect(() => {
    initRound3Words(puzzle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Round 1 animation loop
  useEffect(() => {
    if (currentRound !== 1 || !isPlayingRound1 || round1Transition || totalFailedAttempts >= 6) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    const speeds = [1.5, 2.3, 3.2];
    const speed = speeds[Math.min(round1Level - 1, 2)];

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 32) / 16.666;
      lastTime = now;

      let next = posRef.current + dirRef.current * speed * dt;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;

      if (needleElRef.current) {
        needleElRef.current.style.left = `${next}%`;
      }
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [currentRound, isPlayingRound1, round1Level, round1Transition, totalFailedAttempts]);

  // Round 2 countdowns
  useEffect(() => {
    if (currentRound !== 2 || memoryPhase !== 'intro' || totalFailedAttempts >= 6 || memoryFailMessage) return;
    if (introCountdown <= 0) {
      setMemoryPhase('memorize');
      setMemorizeTimeLeft(5.0);
      return;
    }
    const timer = setTimeout(() => setIntroCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [currentRound, memoryPhase, introCountdown, totalFailedAttempts, memoryFailMessage]);

  useEffect(() => {
    if (currentRound !== 2 || memoryPhase !== 'memorize' || totalFailedAttempts >= 6 || memoryFailMessage) return;
    if (memorizeTimeLeft <= 0) {
      setMemoryPhase('question');
      return;
    }
    const timer = setInterval(() => {
      setMemorizeTimeLeft((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
    }, 100);
    return () => clearInterval(timer);
  }, [currentRound, memoryPhase, memorizeTimeLeft, totalFailedAttempts, memoryFailMessage]);

  const handleStartRound2 = () => {
    sound.playClick();
    setRound1Transition(null);
    setCurrentRound(2);
    setMemoryData(generateMemoryChallenge());
    setMemoryPhase('intro');
    setIntroCountdown(3);
    setQuestionIndex(0);
    setMemoryAnswerInput('');
    setMemoryFailMessage(null);
  };

  const handleFailRound = (fromRound: 1 | 2 | 3) => {
    sound.playAlert();
    const newTotalFails = totalFailedAttempts + 1;
    setTotalFailedAttempts(newTotalFails);
    if (newTotalFails >= 6) return;

    if (fromRound === 1) {
      setIsPlayingRound1(false);
      setRound1Feedback(null);
      setRound1Transition({ success: false });
    } else if (fromRound === 2) {
      setMemoryFailMessage('Memory test failed. Moving to the next test...');
      setTimeout(() => {
        setMemoryFailMessage(null);
        setCurrentRound(3);
        const nextPuzzle = SECRET_FOLDER_PUZZLES[Math.floor(Math.random() * SECRET_FOLDER_PUZZLES.length)];
        setPuzzle(nextPuzzle);
        initRound3Words(nextPuzzle);
      }, 2000);
    } else if (fromRound === 3) {
      setScrambleFailNotice('Incorrect arrangement. Looping back...');
      setTimeout(() => {
        setScrambleFailNotice(null);
        setCurrentRound(2);
        setMemoryData(generateMemoryChallenge());
        setMemoryPhase('intro');
        setIntroCountdown(3);
        setQuestionIndex(0);
        setMemoryAnswerInput('');
        setMemoryFailMessage(null);
      }, 1800);
    }
  };

  const handleRound1Tap = () => {
    if (!isPlayingRound1) return;
    sound.playClick();
    const isHit = posRef.current >= 42 && posRef.current <= 58;

    if (isHit) {
      sound.playNotification();
      setIsPlayingRound1(false);
      setRound1Feedback({ msg: `Override ${round1Level}/3 successful`, type: 'success' });
      setTimeout(() => {
        if (round1Level >= 3) {
          setRound1Feedback(null);
          setRound1Transition({ success: true });
        } else {
          setRound1Level((p) => p + 1);
          setIsPlayingRound1(true);
          setRound1Feedback(null);
        }
      }, 900);
    } else {
      sound.playAlert();
      const nextAttempts = round1Attempts + 1;
      setRound1Attempts(nextAttempts);
      setIsPlayingRound1(false);
      if (nextAttempts >= 3) {
        handleFailRound(1);
      } else {
        setRound1Feedback({ msg: `Missed (${nextAttempts}/3 attempts)`, type: 'error' });
        setTimeout(() => {
          setRound1Feedback(null);
          setIsPlayingRound1(true);
        }, 850);
      }
    }
  };

  const handleMemoryAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoryAnswerInput.trim() || memoryFailMessage) return;

    const currentQ = memoryData.questions[questionIndex];
    const parsed = parseInt(memoryAnswerInput.trim(), 10);

    if (parsed === currentQ.expected) {
      sound.playNotification();
      if (questionIndex + 1 < memoryData.questions.length) {
        setQuestionIndex((q) => q + 1);
        setMemoryAnswerInput('');
      } else {
        setCurrentRound(3);
        const nextPuzzle = SECRET_FOLDER_PUZZLES[Math.floor(Math.random() * SECRET_FOLDER_PUZZLES.length)];
        setPuzzle(nextPuzzle);
        initRound3Words(nextPuzzle);
      }
    } else {
      handleFailRound(2);
    }
  };

  const handleSelectWord = (item: { id: string; word: string }) => {
    sound.playClick();
    setAvailableWords((prev) => prev.filter((w) => w.id !== item.id));
    setSelectedWords((prev) => [...prev, item]);
  };

  const handleUnselectWord = (item: { id: string; word: string }) => {
    sound.playClick();
    setSelectedWords((prev) => prev.filter((w) => w.id !== item.id));
    setAvailableWords((prev) => [...prev, item]);
  };

  const handleVerifyScramble = () => {
    if (selectedWords.length === 0 || scrambleFailNotice) return;
    const formed = selectedWords.map((w) => w.word).join(' ').trim();
    if (formed.toLowerCase() === puzzle.answer.toLowerCase()) {
      sound.playNotification();
      setIsPopupOpen(true);
    } else {
      handleFailRound(3);
    }
  };

  const handleResetAll = () => {
    sound.playClick();
    setTotalFailedAttempts(0);
    setCurrentRound(1);
    setRound1Level(1);
    setRound1Attempts(0);
    setIsPlayingRound1(true);
    setRound1Feedback(null);
    setRound1Transition(null);
  };

  // Access Denied after 6 total fails
  if (totalFailedAttempts >= 6) {
    return (
      <div className="p-4 flex flex-col items-center justify-center text-center min-h-[70dvh]">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-500/40 p-5 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-rose-400">Access denied</h2>
            <p className="text-sm text-slate-300 mt-1">
              You failed 6 consecutive verification checks. Subbu&apos;s secret vault is locked.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => { sound.playClick(); onMailSubbu(); }}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-indigo-600 active:scale-[0.97] text-white text-sm font-medium flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" /> Mail Subbu for access
            </button>
            <button
              type="button"
              onClick={() => { sound.playClick(); onDonate(); }}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-amber-600 active:scale-[0.97] text-white text-sm font-medium flex items-center justify-center gap-2"
            >
              <IndianRupee className="w-4 h-4" /> Donate ₹1 via UPI
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="w-full min-h-[44px] py-2.5 text-slate-400 text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Retry protocol
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Compact status line (never overflows narrow screens) */}
      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs">
        <span className="text-rose-400 font-semibold">admin_protocol</span>
        <span className="text-slate-400">
          round {currentRound}/3 · fails {totalFailedAttempts}/6
        </span>
      </div>

      {/* Round 1: Reflex Tap */}
      {currentRound === 1 && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-4">
          {round1Transition ? (
            <div className="text-center space-y-4 py-4">
              <p className="font-display font-semibold text-base text-slate-100">
                {round1Transition.success
                  ? 'Reflex override complete!'
                  : 'Reflex override failed! Moving to Round 2...'}
              </p>
              <button
                type="button"
                onClick={handleStartRound2}
                className="w-full min-h-[48px] rounded-xl bg-purple-600 active:scale-[0.97] text-white text-sm font-medium flex items-center justify-center gap-2"
              >
                Continue to Round 2 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <h2 className="font-display font-semibold text-base text-slate-100">
                    Reflex override ({round1Level}/3)
                  </h2>
                </div>
                <span className="text-xs text-slate-400">Tries: {round1Attempts}/3</span>
              </div>

              <p className="text-sm text-slate-300">
                Tap the bar or the Override button when the needle hits the green zone.
              </p>

              {/* Tappable needle bar */}
              <div
                onClick={handleRound1Tap}
                role="button"
                tabIndex={0}
                aria-label="Timing bar, tap when needle is in green zone"
                className="relative h-14 w-full rounded-xl bg-slate-950 border border-slate-700 overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
              >
                {/* Target zone (42% - 58%) */}
                <div
                  className="absolute top-0 bottom-0 bg-emerald-500/25 border-x-2 border-emerald-400"
                  style={{ left: '42%', width: '16%' }}
                />
                {/* Needle */}
                <div
                  ref={needleElRef}
                  className="absolute top-1 bottom-1 w-1.5 -ml-[3px] rounded-full bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)]"
                  style={{ left: '50%' }}
                />
              </div>

              {round1Feedback && (
                <p
                  className={`text-sm font-medium text-center ${
                    round1Feedback.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {round1Feedback.msg}
                </p>
              )}

              <button
                type="button"
                onClick={handleRound1Tap}
                disabled={!isPlayingRound1}
                className="w-full min-h-[52px] rounded-xl bg-rose-600 active:scale-[0.97] disabled:opacity-50 text-white font-display font-semibold text-base shadow-lg transition-transform"
              >
                Tap to Override
              </button>
            </>
          )}
        </div>
      )}

      {/* Round 2: Memory Challenge */}
      {currentRound === 2 && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-400" />
            <h2 className="font-display font-semibold text-base text-slate-100">
              Memory verification
            </h2>
          </div>

          {memoryFailMessage ? (
            <div className="py-6 text-center text-rose-400 text-sm font-medium">
              {memoryFailMessage}
            </div>
          ) : memoryPhase === 'intro' ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-slate-300">Memorize the 4 numbers coming up...</p>
              <p className="font-display text-4xl font-bold text-purple-400">{introCountdown}</p>
            </div>
          ) : memoryPhase === 'memorize' ? (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between text-xs text-amber-300 font-mono">
                <span className="flex items-center gap-1">
                  <Timer className="w-4 h-4" /> Memorize
                </span>
                <span>{memorizeTimeLeft.toFixed(1)}s</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {memoryData.numbers.map((num, i) => (
                  <div
                    key={i}
                    className="py-5 rounded-xl bg-slate-950 border border-purple-500/40 text-center font-mono text-3xl font-bold text-white"
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleMemoryAnswerSubmit} className="space-y-4">
              <p className="text-xs text-slate-400">
                Question {questionIndex + 1} of {memoryData.questions.length}
              </p>
              <p className="text-base font-medium text-slate-100">
                {memoryData.questions[questionIndex].prompt}
              </p>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={memoryAnswerInput}
                onChange={(e) => setMemoryAnswerInput(e.target.value)}
                placeholder="Enter number..."
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-purple-400"
                autoFocus
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-purple-600 active:scale-[0.97] text-white font-medium text-base"
              >
                Submit answer
              </button>
            </form>
          )}
        </div>
      )}

      {/* Round 3: Word Scramble */}
      {currentRound === 3 && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-100">
            Final passphrase
          </h2>
          <p className="text-sm text-slate-300">
            Tap the words in order to form the secret sentence.
          </p>

          {/* Selected words drop area */}
          <div className="min-h-[64px] p-3 rounded-xl bg-slate-950 border border-slate-700 flex flex-wrap gap-2">
            {selectedWords.length === 0 ? (
              <span className="text-sm text-slate-500">Tap words below...</span>
            ) : (
              selectedWords.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleUnselectWord(item)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-purple-600/30 border border-purple-400/50 text-purple-200 text-sm font-medium active:scale-[0.96]"
                >
                  {item.word}
                </button>
              ))
            )}
          </div>

          {/* Available word chips */}
          <div className="flex flex-wrap gap-2">
            {availableWords.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectWord(item)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium active:scale-[0.96]"
              >
                {item.word}
              </button>
            ))}
          </div>

          {scrambleFailNotice && (
            <p className="text-sm text-rose-400 text-center">{scrambleFailNotice}</p>
          )}

          <button
            type="button"
            onClick={handleVerifyScramble}
            disabled={availableWords.length > 0 || Boolean(scrambleFailNotice)}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 disabled:opacity-40 active:scale-[0.97] text-white font-medium text-base"
          >
            Verify passphrase
          </button>
        </div>
      )}

      {/* Unlock Celebration Modal */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-5">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-emerald-500/40 p-6 text-center space-y-4">
            <div className="text-4xl">{puzzle.popup.emoji}</div>
            <h3 className="font-display font-bold text-lg text-emerald-400 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              {puzzle.popup.title}
            </h3>
            <p className="text-sm text-slate-200">{puzzle.popup.subtitle}</p>
            <p className="text-xs text-slate-400 italic">{puzzle.popup.jab}</p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsPopupOpen(false);
                onUnlock();
              }}
              className="w-full min-h-[48px] rounded-xl bg-emerald-600 active:scale-[0.97] text-white font-medium text-base"
            >
              {puzzle.popup.buttonText}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
