'use client';

import { useId } from 'react';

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
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#16130F] dark:text-[#F4F1EC]"
        >
          {label}
        </label>
        <span className="rounded-full bg-[#F4F1EC] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#C2462A] ring-1 ring-[#E3DACF] dark:bg-white/10 dark:text-[#E9876C] dark:ring-white/15">
          {displayValue ?? clamped}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        onChange={(e) => onChange(Number(e.target.value))}
        className="truecard-slider w-full"
        style={{
          background: `linear-gradient(to right, #C2462A 0%, #C2462A ${pct}%, #E3DACF ${pct}%)`,
        }}
      />
      {hint && (
        <p className="text-xs text-[#6B635A] dark:text-white/55">{hint}</p>
      )}
    </div>
  );
}
