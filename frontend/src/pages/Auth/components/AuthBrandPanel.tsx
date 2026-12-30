import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Gift,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useTheme } from '../../../theme';
import { BRAND } from '../../../brand';
import { BrandLogo } from '../../../components/common/Brand';

interface Slide {
  badge: string;
  icon: React.ElementType;
  headline: string;
  accent: string;
  body: string;
  highlights: string[];
}

const SLIDES: Slide[] = [
  {
    badge: 'Early Access · Free',
    icon: Gift,
    headline: 'Create without limits.',
    accent: 'On us, for now.',
    body: 'Welcome to the very first release of GearONE AI Gateway. As part of our early-access test, every generation tool — text, image, and video — is completely free.',
    highlights: [
      'Full access to AI Chat, Image Studio & Video Studio',
      'Limited-time early access while we scale',
      'No subscriptions required to get started',
    ],
  },
  {
    badge: 'No AI Slop',
    icon: Wand2,
    headline: 'Natural visuals,',
    accent: 'not AI slop.',
    body: 'Unlike heavily filtered industry models, GearONE delivers authentic, film-grade results with real creative freedom — so your work looks crafted, not synthetic.',
    highlights: [
      'Unrestricted usage across creative workflows',
      'Photorealistic lighting, texture, and motion',
      'Built for real client work and iteration',
    ],
  },
  {
    badge: 'Priority Slots Soon',
    icon: CalendarClock,
    headline: 'Limited queue today.',
    accent: 'Priority booking next.',
    body: 'Because we run dedicated GPU infrastructure, queue capacity is limited during early access. Soon, you can book free time slots to skip ahead of the line.',
    highlights: [
      'Live queue number visible right inside each studio',
      'Free calendar booking system launching soon',
      'Your UI & tools improve with every release',
    ],
  },
];

const AUTO_ADVANCE_MS = 6000;

export const AuthBrandPanel: React.FC = () => {
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, []);

  const slide = SLIDES[index];
  const SlideIcon = slide.icon;

  const goPrev = () => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <div
      className="relative hidden flex-col justify-between border-r p-10 xl:p-12 lg:flex"
      style={{
        borderColor: colors.borderLight,
        background:
          'linear-gradient(160deg, rgba(255,255,255,0.03) 0%, rgba(13,14,16,0.45) 100%)',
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
          v0.1 Early Access
        </span>
      </div>

      {/* Carousel Content */}
      <div className="my-10 space-y-6 animate-in fade-in duration-300" key={index}>
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
          style={{
            borderColor: colors.borderLight,
            backgroundColor: 'rgba(255,255,255,0.04)',
            color: colors.textSecondary,
          }}
        >
          <SlideIcon size={13} style={{ color: colors.info }} />
          {slide.badge}
        </div>

        <h1
          className="text-4xl font-bold tracking-tight leading-[1.1] xl:text-[42px]"
          style={{ color: colors.text, fontFamily: 'Manrope, Inter, sans-serif' }}
        >
          {slide.headline}
          <span
            className="block mt-1"
            style={{
              background: 'linear-gradient(90deg, #f1f3f5 0%, #94a3c8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {slide.accent}
          </span>
        </h1>

        <p className="max-w-md text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
          {slide.body}
        </p>

        <ul className="space-y-3 pt-2">
          {slide.highlights.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <div
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: colors.info,
                }}
              >
                <Sparkles size={11} />
              </div>
              <span className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Carousel Controls + Footer */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2" role="tablist" aria-label="Feature highlights">
            {SLIDES.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.badge}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${i + 1}: ${s.badge}`}
                  onClick={() => setIndex(i)}
                  className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                  style={{
                    width: active ? 28 : 8,
                    backgroundColor: active ? colors.text : 'rgba(255,255,255,0.2)',
                  }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors hover:bg-white/10"
              style={{ borderColor: colors.borderLight, color: colors.textSecondary }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full border flex items-center justify-center transition-colors hover:bg-white/10"
              style={{ borderColor: colors.borderLight, color: colors.textSecondary }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <div
          className="flex items-center justify-between border-t pt-4 text-xs"
          style={{ borderColor: colors.borderLight, color: colors.textMuted }}
        >
          <span>Limited-time free early access</span>
          <span className="font-mono text-[11px] opacity-80">v0.1 · GearONE Gateway</span>
        </div>
      </div>
    </div>
  );
};
