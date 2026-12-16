'use client';

import { useEffect, useId, useState } from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  hint?: string;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  hint,
  onChange,
}: SliderProps) {
  const id = useId();
  const numberId = `${id}-num`;
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(String(clamped));

  useEffect(() => {
    if (!focused) {
      setDraft(clamped.toLocaleString('en-US', { maximumFractionDigits: 4 }));
    }
  }, [clamped, focused]);

  const handleExactChange = (raw: string) => {
    setDraft(raw);
    const cleaned = raw.replace(/,/g, '').trim();
    if (cleaned === '') {
      onChange(min);
      return;
    }
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed)) {
      onChange(Math.min(max, Math.max(min, parsed)));
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#16130F] dark:text-[#F4F1EC]"
        >
          {label}
        </label>
        <span className="rounded-full bg-[#F4F1EC] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#B03A20] ring-1 ring-[#E3DACF] dark:bg-white/10 dark:text-[#E9876C] dark:ring-white/15">
          {displayValue ?? clamped}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex min-h-[44px] flex-1 items-center">
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={clamped}
            onChange={(e) => onChange(Number(e.target.value))}
            className="truecard-slider w-full touch-pan-y"
            style={{
              background: `linear-gradient(to right, #C2462A 0%, #C2462A ${pct}%, #E3DACF ${pct}%)`,
            }}
          />
        </div>
        <input
          id={numberId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label={`${label} exact value`}
          value={
            focused
              ? draft
              : clamped.toLocaleString('en-US', { maximumFractionDigits: 4 })
          }
          onFocus={() => {
            setFocused(true);
            setDraft(String(clamped));
          }}
          onBlur={() => {
            setFocused(false);
            setDraft(
              clamped.toLocaleString('en-US', { maximumFractionDigits: 4 }),
            );
          }}
          onChange={(e) => handleExactChange(e.target.value)}
          className="min-h-[44px] w-24 shrink-0 rounded-xl border border-[#E3DACF] bg-[#FBF9F6] px-2.5 py-2 text-right text-base font-medium tabular-nums text-[#16130F] focus:border-[#C2462A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C2462A]/20 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#E9876C]"
        />
      </div>
      {hint && (
        <p className="text-xs text-[#524B43] dark:text-white/70">{hint}</p>
      )}
    </div>
  );
}
