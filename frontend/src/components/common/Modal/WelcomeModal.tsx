import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Film,
  ImagePlus,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import { useTheme } from '../../../theme';
import { BrandMark } from '../Brand';

const STORAGE_KEY = 'giva_welcome_seen_v1';

const STATS = [
  { value: 'Free', label: 'Early access', sub: 'All tools unlocked', accent: '#60a5fa' },
  { value: 'Real', label: 'No AI slop', sub: 'Unfiltered visuals', accent: '#93c5fd' },
  { value: 'v0.1', label: 'Live beta', sub: 'Rapid updates', accent: '#e2e8f0' },
];

const TOOLS = [
  { icon: MessageSquare, label: 'AI Chat' },
  { icon: ImagePlus, label: 'Image Studio' },
  { icon: Film, label: 'Video Studio' },
];

export const WelcomeModal: React.FC = () => {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-[28px] border overflow-hidden shadow-2xl"
        style={{
          backgroundColor: '#0f1115',
          borderColor: 'rgba(255,255,255,0.1)',
        }}
      >
        {/* Top ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[200px] rounded-full blur-3xl opacity-25"
          style={{
            background: 'radial-gradient(circle, #3b82f6 0%, #1d4ed8 45%, transparent 75%)',
          }}
        />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close welcome dialog"
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
          style={{ color: colors.textMuted }}
        >
          <X size={16} />
        </button>

        {/* Visual Hero */}
        <div className="relative px-6 pt-8 pb-5 text-center flex flex-col items-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center border mb-4 shadow-lg"
            style={{
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderColor: 'rgba(255,255,255,0.12)',
            }}
          >
            <BrandMark size={32} />
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider mb-3"
            style={{
              borderColor: 'rgba(96, 165, 250, 0.3)',
              backgroundColor: 'rgba(59, 130, 246, 0.12)',
              color: '#93c5fd',
            }}
          >
            <Sparkles size={11} />
            v0.1 Early Access
          </span>

          <h2
            id="welcome-modal-title"
            className="text-2xl sm:text-[28px] font-bold tracking-tight leading-tight"
            style={{ color: '#f8fafc', fontFamily: 'Manrope, Inter, sans-serif' }}
          >
            Create without limits.
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm" style={{ color: 'rgba(203,213,225,0.75)' }}>
            Natural, unrestricted visuals — free while we test.
          </p>

          {/* Tool chips */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
            {TOOLS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  borderColor: 'rgba(255,255,255,0.08)',
                  color: '#e2e8f0',
                }}
              >
                <Icon size={12} style={{ color: '#93c5fd' }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* 3-column bento highlights */}
        <div className="px-6 pb-3 grid grid-cols-3 gap-2.5">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border p-3 text-center"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                borderColor: 'rgba(255,255,255,0.07)',
              }}
            >
              <div
                className="text-lg font-bold tracking-tight"
                style={{ color: stat.accent, fontFamily: 'Manrope, Inter, sans-serif' }}
              >
                {stat.value}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: '#f1f5f9' }}>
                {stat.label}
              </div>
              <div className="text-[10px] mt-0.5" style={{ color: 'rgba(148,163,184,0.8)' }}>
                {stat.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Distinct Priority Booking spotlight banner */}
        <div className="px-6 pb-5">
          <div
            className="flex items-center gap-3.5 rounded-2xl border p-3.5"
            style={{
              background:
                'linear-gradient(120deg, rgba(59,130,246,0.16) 0%, rgba(29,78,216,0.08) 100%)',
              borderColor: 'rgba(96,165,250,0.4)',
              boxShadow: '0 0 24px rgba(59,130,246,0.14)',
            }}
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'rgba(59,130,246,0.2)',
                borderColor: 'rgba(96,165,250,0.35)',
                color: '#bfdbfe',
              }}
            >
              <CalendarClock size={19} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold tracking-tight" style={{ color: '#eff6ff' }}>
                  Priority Booking
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: '#3b82f6',
                    color: '#ffffff',
                  }}
                >
                  Coming Soon · Free
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'rgba(191,219,254,0.85)' }}>
                Skip the limited queue — reserve a free time slot ahead of everyone.
              </p>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div
          className="px-6 py-4 border-t flex flex-col gap-2.5"
          style={{
            borderColor: 'rgba(255,255,255,0.07)',
            backgroundColor: 'rgba(255,255,255,0.02)',
          }}
        >
          <button
            type="button"
            onClick={dismiss}
            className="w-full h-11 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer"
            style={{
              background: 'linear-gradient(90deg, #f8fafc 0%, #e2e8f0 100%)',
              color: '#0f172a',
            }}
          >
            <span>Start Creating</span>
            <ArrowRight size={16} />
          </button>

          <p className="text-[11px] text-center" style={{ color: 'rgba(148,163,184,0.75)' }}>
            Limited-time offer · Grab your seat while testing is open.
          </p>
        </div>
      </div>
    </div>
  );
};
