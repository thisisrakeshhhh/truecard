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
        className="block text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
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
          className={`w-full rounded-xl border border-slate-200 bg-white/90 py-2.5 text-sm font-medium tabular-nums text-slate-900 transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/25 dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-teal-400 ${
            prefix ? 'pl-10' : 'pl-3.5'
          } ${suffix ? 'pr-10' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {hint && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}
