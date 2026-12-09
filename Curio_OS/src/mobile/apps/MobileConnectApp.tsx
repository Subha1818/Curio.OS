import React, { useState, useEffect, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { Send, CheckCircle2, AlertCircle, Clock, RefreshCw, Lock } from 'lucide-react';
import { sound } from '../../utils/sound';

const SUBBU_EMAIL = 'subhajitpatra1818@gmail.com';
const MAX_CHARS = 2000;
const RATE_LIMIT_SECONDS = 60;
const LAST_SENT_KEY = 'curio_gmail_last_sent';

export const MobileConnectApp: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState("Let's connect");
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [validationTip, setValidationTip] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const timerRef = useRef<number | null>(null);

  // Keep sticky Send bar above virtual keyboard via visualViewport
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewport = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    vv.addEventListener('resize', handleViewport);
    vv.addEventListener('scroll', handleViewport);
    return () => {
      vv.removeEventListener('resize', handleViewport);
      vv.removeEventListener('scroll', handleViewport);
    };
  }, []);

  useEffect(() => {
    const check = () => {
      const last = localStorage.getItem(LAST_SENT_KEY);
      if (last) {
        const rem = RATE_LIMIT_SECONDS - Math.floor((Date.now() - Number(last)) / 1000);
        setCooldown(rem > 0 ? rem : 0);
      }
    };
    check();
    timerRef.current = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const isValidEmail = (addr: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending || cooldown > 0) return;

    if (honeypot.trim() !== '') {
      setIsSent(true);
      return;
    }

    if (!name.trim()) {
      setValidationTip('Please enter your name.');
      sound.playAlert();
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setValidationTip('Please enter a valid email address.');
      sound.playAlert();
      return;
    }
    if (!message.trim()) {
      setValidationTip('Write a short message before sending.');
      sound.playAlert();
      return;
    }

    setValidationTip(null);
    setIsSending(true);
    sound.playClick();

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_vanxewj';
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_lxnsuml';
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'P_lFzHqGWDhysQjRW';

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          user_name: name.trim(),
          user_email: email.trim(),
          subject: subject.trim() || "Let's connect",
          message: message.trim(),
          to_email: SUBBU_EMAIL,
        },
        publicKey
      );
      localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
      setCooldown(RATE_LIMIT_SECONDS);
      setIsSent(true);
      sound.playNotification();
    } catch {
      setValidationTip('Failed to send message. Please try again in a moment.');
      sound.playAlert();
    } finally {
      setIsSending(false);
    }
  };

  if (isSent) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center min-h-[70dvh] space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="font-display font-bold text-xl text-white">Message sent!</h2>
        <p className="text-sm text-slate-300 max-w-xs">
          Thanks for reaching out, {name.trim() || 'friend'}. Subbu will get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setIsSent(false);
            setMessage('');
          }}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium flex items-center gap-2 active:scale-[0.97]"
        >
          <RefreshCw className="w-4 h-4" /> Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col min-h-full">
      <div className="flex-1 p-4 space-y-4 pb-24">
        {/* Locked To chip */}
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10">
          <span className="text-xs text-slate-400">To</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
            <Lock className="w-3 h-3" /> {SUBBU_EMAIL}
          </span>
        </div>

        {/* Honeypot */}
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        <div className="space-y-1.5">
          <label htmlFor="mc-name" className="text-xs font-medium text-slate-300">
            Your name
          </label>
          <input
            id="mc-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-900 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="mc-email" className="text-xs font-medium text-slate-300">
            Your email
          </label>
          <input
            id="mc-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-900 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="mc-subject" className="text-xs font-medium text-slate-300">
            Subject
          </label>
          <input
            id="mc-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-900 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="mc-msg" className="text-xs font-medium text-slate-300">
              Message
            </label>
            <span className="text-[11px] text-slate-500">
              {message.length}/{MAX_CHARS}
            </span>
          </div>
          <textarea
            id="mc-msg"
            rows={5}
            maxLength={MAX_CHARS}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Say hello or share an idea..."
            className="w-full p-3.5 rounded-xl bg-slate-900 border border-white/10 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400 resize-none"
          />
        </div>

        {validationTip && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationTip}</span>
          </div>
        )}
      </div>

      {/* Sticky Bottom Send Bar above keyboard */}
      <div
        className="sticky bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-md border-t border-white/10 px-4 py-3 mobile-pb-safe"
        style={{
          transform: keyboardOffset > 0 ? `translateY(-${keyboardOffset}px)` : undefined,
        }}
      >
        <button
          type="submit"
          disabled={isSending || cooldown > 0}
          className="w-full min-h-[48px] rounded-xl bg-emerald-600 disabled:opacity-50 active:scale-[0.97] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg transition-transform"
        >
          {cooldown > 0 ? (
            <>
              <Clock className="w-4 h-4" /> Wait {cooldown}s
            </>
          ) : isSending ? (
            <span>Sending...</span>
          ) : (
            <>
              <Send className="w-4 h-4" /> Send message
            </>
          )}
        </button>
      </div>
    </form>
  );
};
