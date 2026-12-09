import React from 'react';
import { Skull, AlertTriangle } from 'lucide-react';
import { sound } from '../../utils/sound';
import { useVoid } from '../../context/VoidContext';

const SEQUENCE: { message: string; subtext: string; color: string }[] = [
  {
    message: 'THERE IS NOTHING HERE.',
    subtext: 'Restricted access',
    color: 'text-slate-200',
  },
  {
    message: 'Why?',
    subtext: 'Curiosity is dangerous in this sector.',
    color: 'text-purple-400',
  },
  {
    message: 'Seriously?',
    subtext: 'The Void is watching you.',
    color: 'text-indigo-400',
  },
  {
    message: 'Stop.',
    subtext: 'Every tap frays the membrane. You were warned.',
    color: 'text-amber-400',
  },
  {
    message: '...',
    subtext: 'Silence speaks what I cannot. Still here?',
    color: 'text-rose-400',
  },
  {
    message: 'Fine.',
    subtext: 'VOID.EXE is no longer contained.',
    color: 'text-rose-500',
  },
];

export const MobileVoidApp: React.FC = () => {
  const { voidClickCount, isVoidAwoken, escalateVoid } = useVoid();
  const currentStep = SEQUENCE[Math.min(voidClickCount, SEQUENCE.length - 1)];

  const handleTap = () => {
    sound.playAlert();
    escalateVoid();
  };

  return (
    <div className="min-h-full bg-black p-6 flex flex-col items-center justify-center text-center space-y-6">
      <button
        type="button"
        onClick={handleTap}
        aria-label="Poke the Void"
        className={`w-24 h-24 rounded-full border-2 flex items-center justify-center transition-transform active:scale-95 ${
          isVoidAwoken
            ? 'border-rose-500 bg-rose-950/40 shadow-[0_0_30px_rgba(244,63,94,0.45)]'
            : 'border-slate-700 bg-slate-900'
        }`}
      >
        {isVoidAwoken ? (
          <AlertTriangle className="w-10 h-10 text-rose-400 animate-pulse" />
        ) : (
          <Skull className="w-10 h-10 text-rose-500" />
        )}
      </button>

      <div className="space-y-2 max-w-xs">
        <p className={`font-display font-bold text-2xl ${currentStep.color}`}>
          {currentStep.message}
        </p>
        <p className="text-sm text-slate-400">{currentStep.subtext}</p>
      </div>

      {!isVoidAwoken && (
        <button
          type="button"
          onClick={handleTap}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-mono active:scale-[0.96]"
        >
          Tap ({Math.min(voidClickCount, 5)}/5)
        </button>
      )}

      {isVoidAwoken && (
        <p className="text-xs font-mono text-rose-400">
          Containment breached — check your Home screen.
        </p>
      )}
    </div>
  );
};
