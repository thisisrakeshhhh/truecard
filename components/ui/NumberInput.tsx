'use client';

import { useEffect, useId, useState } from 'react';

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

function formatWithCommas(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export function NumberInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  hint,
}: NumberInputProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatWithCommas(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!focused) {
      setDraft(formatWithCommas(value));
    }
  }, [value, focused]);

  const handleChange = (raw: string) => {
    setDraft(raw);
    const cleaned = raw.replace(/,/g, '').trim();
    if (cleaned === '') {
      setError(null);
      onChange(min);
      return;
    }
    if (!/^-?\d*(\.\d*)?$/.test(cleaned)) {
      setError('Enter a valid number.');
      return;
    }
    const parsed = parseFloat(cleaned);
    if (!Number.isFinite(parsed)) {
      setError('Enter a valid number.');
      return;
    }
    if (parsed < min) {
      setError(`Minimum allowed is ${formatWithCommas(min)}.`);
      onChange(min);
      return;
    }
    if (max !== undefined && parsed > max) {
      setError(`Maximum allowed is ${formatWithCommas(max)}.`);
      onChange(max);
      return;
    }
    setError(null);
    onChange(parsed);
  };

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
          <span className="pointer-events-none absolute left-3.5 text-base font-semibold text-[#5C544B] dark:text-white/70">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          value={focused ? draft : formatWithCommas(value)}
          onFocus={() => {
            setFocused(true);
            setDraft(Number.isFinite(value) ? String(value) : '0');
          }}
          onBlur={() => {
            setFocused(false);
            setError(null);
            setDraft(formatWithCommas(value));
          }}
          onChange={(e) => handleChange(e.target.value)}
          className={`min-h-[44px] w-full rounded-xl border bg-[#FBF9F6] py-2.5 text-base font-medium tabular-nums text-[#16130F] transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-white/[0.06] dark:text-white ${
            error
              ? 'border-[#B03A20] focus:border-[#B03A20] focus:ring-[#B03A20]/25 dark:border-[#E9876C]'
              : 'border-[#E3DACF] focus:border-[#C2462A] focus:ring-[#C2462A]/20 dark:border-white/15 dark:focus:border-[#E9876C]'
          } ${prefix ? 'pl-10' : 'pl-3.5'} ${suffix ? 'pr-12' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 text-sm font-semibold text-[#5C544B] dark:text-white/70">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[#B03A20] dark:text-[#E9876C]"
        >
          {error}
        </p>
      )}
      {hint && (
        <p className="text-xs text-[#5C544B] dark:text-white/65">{hint}</p>
      )}
    </div>
  );
}
