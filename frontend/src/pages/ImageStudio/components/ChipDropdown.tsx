import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export function ScreenIcon({ w, h }: { w: number; h: number }) {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center">
      <span
        className="block rounded-[2px] border-[1.5px] border-current"
        style={{ width: w, height: h }}
      />
    </span>
  );
}

interface ChipDropdownProps<T extends string> {
  label: React.ReactNode;
  icon?: React.ReactNode;
  value: T;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  onChange: (value: T) => void;
}

export function ChipDropdown<T extends string>({
  label,
  icon,
  value,
  options,
  onChange,
}: ChipDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/90 transition hover:bg-white/[0.12]"
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={12} className="text-white/50" />
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute bottom-full left-0 z-30 mb-1.5 min-w-[130px] rounded-xl border border-white/15 bg-[#11151d]/95 p-1 shadow-2xl backdrop-blur-xl"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  active ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {opt.icon}
                  <span>{opt.label}</span>
                </span>
                {active && <Check size={12} className="text-cyan-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
