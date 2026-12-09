import React, { useState, useRef, useEffect } from 'react';
import { subbuData } from '../../data/subbuData';
import { socialsData } from '../../data/socialsData';
import { sound } from '../../utils/sound';

const QUICK_COMMANDS = [
  'help',
  'subbu -about',
  'subbu -projects',
  'subbu -skill',
  'clear',
];

interface TerminalLine {
  id: number;
  command?: string;
  output: React.ReactNode;
}

export const MobileTerminalApp: React.FC = () => {
  const [input, setInput] = useState('');
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [history, setHistory] = useState<TerminalLine[]>([
    {
      id: 0,
      output: (
        <div className="space-y-1 text-slate-300">
          <p className="text-pink-400 font-semibold">Curio.OS Terminal (Mobile)</p>
          <p className="text-xs text-slate-400">
            Tap a quick command below or type <span className="text-amber-300">help</span>.
          </p>
        </div>
      ),
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      setKeyboardOffset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop));
    };
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    sound.playClick();

    const lower = cmd.toLowerCase();
    if (lower === 'clear' || lower === 'cls') {
      setHistory([]);
      setInput('');
      return;
    }

    let output: React.ReactNode;

    if (lower === 'help') {
      output = (
        <div className="space-y-1 text-xs">
          <p className="text-amber-300">Available commands:</p>
          <p>
            <span className="text-pink-400">subbu -about</span> — Profile &amp; bio
          </p>
          <p>
            <span className="text-pink-400">subbu -projects</span> — Featured builds
          </p>
          <p>
            <span className="text-pink-400">subbu -skill</span> — Tech stack
          </p>
          <p>
            <span className="text-pink-400">subbu -socials</span> — Social links
          </p>
          <p>
            <span className="text-pink-400">clear</span> — Clear terminal
          </p>
        </div>
      );
    } else if (lower === 'subbu -about') {
      output = (
        <div className="space-y-1 text-xs">
          <p className="text-white font-semibold">
            {subbuData.profile.name} ({subbuData.profile.alias})
          </p>
          <p className="text-emerald-300">{subbuData.profile.role}</p>
          <p className="text-slate-400">{subbuData.profile.location}</p>
          <p className="text-slate-300 italic pt-1">{subbuData.profile.quote}</p>
        </div>
      );
    } else if (lower === 'subbu -projects') {
      output = (
        <div className="space-y-1.5 text-xs">
          {subbuData.projects.map((p) => (
            <div key={p.id}>
              <span className="text-cyan-300 font-semibold">
                [{p.id}] {p.name}
              </span>{' '}
              <span className="text-slate-400">— {p.description}</span>
            </div>
          ))}
        </div>
      );
    } else if (lower === 'subbu -skill' || lower === 'subbu -skills') {
      output = (
        <div className="space-y-2 text-xs">
          {subbuData.skills.map((cat) => (
            <div key={cat.category}>
              <p className="text-purple-300 font-semibold">{cat.category}</p>
              <p className="text-slate-300">
                {cat.skills.map((s) => s.name).join(', ')}
              </p>
            </div>
          ))}
        </div>
      );
    } else if (lower === 'subbu -socials') {
      output = (
        <div className="space-y-1 text-xs">
          {socialsData
            .filter((s) => s.url)
            .map((s) => (
              <div key={s.id}>
                <span className="text-amber-300">{s.name}:</span>{' '}
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 underline"
                >
                  {s.handle}
                </a>
              </div>
            ))}
        </div>
      );
    } else {
      output = (
        <p className="text-xs text-rose-400">
          Command not found: {cmd}. Try <span className="text-amber-300">help</span>.
        </p>
      );
    }

    setHistory((prev) => [...prev, { id: Date.now() + Math.random(), command: cmd, output }]);
    setInput('');
  };

  return (
    <div
      className="flex flex-col h-full bg-slate-950 font-mono text-sm"
      style={{ paddingBottom: keyboardOffset }}
    >
      {/* Output area */}
      <div className="flex-1 min-h-0 overflow-y-auto mobile-scroll p-4 space-y-3">
        {history.map((item) => (
          <div key={item.id} className="space-y-1">
            {item.command && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-pink-400">$</span>
                <span className="text-slate-100">{item.command}</span>
              </div>
            )}
            <div className="pl-3">{item.output}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick command chips + Input bar pinned above keyboard */}
      <div className="shrink-0 bg-slate-900/95 border-t border-white/10 mobile-pb-safe">
        <div className="flex items-center gap-2 overflow-x-auto px-3 py-2 no-scrollbar">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="shrink-0 min-h-[36px] px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-amber-300 active:scale-[0.95] transition-transform"
            >
              {cmd}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="px-3 pb-2.5 flex items-center gap-2"
        >
          <span className="text-pink-400 font-bold">$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a command..."
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 min-h-[44px] bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-pink-600/25 border border-pink-500/40 text-pink-200 text-xs font-medium active:scale-[0.95]"
          >
            Run
          </button>
        </form>
      </div>
    </div>
  );
};
