'use client';

import { useId } from 'react';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  hint,
}: NumberInputProps) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#16130F] dark:text-[#F4F1EC]"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-[#6B635A] dark:text-white/55">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            onChange(Number.isNaN(parsed) ? 0 : Math.max(min, parsed));
          }}
          className={`w-full rounded-xl border border-[#E3DACF] bg-[#FBF9F6] py-2.5 text-sm font-medium tabular-nums text-[#16130F] transition-all focus:border-[#C2462A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C2462A]/20 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#E9876C] ${
            prefix ? 'pl-10' : 'pl-3.5'
          } ${suffix ? 'pr-10' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 text-xs font-semibold text-[#6B635A] dark:text-white/55">
            {suffix}
          </span>
        )}
      </div>
      {hint && (
        <p className="text-xs text-[#6B635A] dark:text-white/55">{hint}</p>
      )}
    </div>
  );
}
