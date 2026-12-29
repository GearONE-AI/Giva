import React from 'react';
import { Cpu, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { useTheme } from '../../../theme';
import { BRAND } from '../../../brand';
import { BrandLogo } from '../../../components/common/Brand';

const HIGHLIGHTS = [
  {
    icon: Cpu,
    title: 'Local-first compute',
    description: 'Run chat, image, and video models directly on your own GPU hardware.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero data egress',
    description: 'Prompts, weights, and generated assets stay inside your private network.',
  },
  {
    icon: Zap,
    title: 'Unified inference API',
    description: 'One low-latency gateway across every studio workflow and endpoint.',
  },
];

export const AuthBrandPanel: React.FC = () => {
  const { colors } = useTheme();

  return (
    <div
      className="relative hidden flex-col justify-between border-r p-10 xl:p-12 lg:flex"
      style={{
        borderColor: colors.borderLight,
        background:
          'linear-gradient(160deg, rgba(255,255,255,0.03) 0%, rgba(13,14,16,0.35) 100%)',
      }}
    >
      <div className="flex items-center justify-between">
        <BrandLogo markSize={34} fontSize={22} subtitle={BRAND.product} />
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide"
          style={{
            borderColor: 'rgba(52, 211, 153, 0.25)',
            backgroundColor: 'rgba(52, 211, 153, 0.08)',
            color: colors.successLight,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Gateway Ready
        </span>
      </div>

      <div className="my-12 space-y-6">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
          style={{
            borderColor: colors.borderLight,
            backgroundColor: 'rgba(255,255,255,0.03)',
            color: colors.textSecondary,
          }}
        >
          <Sparkles size={13} style={{ color: colors.info }} />
          Private multimodal workspace
        </div>

        <h1
          className="text-4xl font-bold tracking-tight leading-[1.1] xl:text-[42px]"
          style={{ color: colors.text, fontFamily: 'Manrope, Inter, sans-serif' }}
        >
          One studio for every
          <span
            className="block mt-1"
            style={{
              background: 'linear-gradient(90deg, #f1f3f5 0%, #94a3c8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            model you own.
          </span>
        </h1>

        <p className="max-w-md text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
          Chat, generate studio-grade images, and synthesize video on your own hardware —
          orchestrated through a single, ultra-fast console.
        </p>

        <div className="space-y-4 pt-4">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.035)',
                  borderColor: colors.borderLight,
                  color: colors.info,
                }}
              >
                <Icon size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: colors.text }}>
                  {title}
                </p>
                <p className="text-xs leading-relaxed mt-0.5" style={{ color: colors.textMuted }}>
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex items-center justify-between border-t pt-5 text-xs"
        style={{ borderColor: colors.borderLight, color: colors.textMuted }}
      >
        <span>End-to-end local control</span>
        <span className="font-mono text-[11px] opacity-80">v0.1 · Local Node</span>
      </div>
    </div>
  );
};
