'use client';

import { memo, useCallback, useEffect, useId, useMemo, useState } from 'react';
import { parseAmount } from '@/lib/parseAmount';

interface NumberInputProps {
  label: string;
  value: number;
  onChange?: (value: number) => void;
  fieldKey?: string;
  onFieldChange?: (fieldKey: string, value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}

const commaFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });

function formatWithCommas(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return commaFormatter.format(n);
}

export const NumberInput = memo(function NumberInput({
  label,
  value,
  onChange,
  fieldKey,
  onFieldChange,
  prefix,
  suffix,
  min = 0,
  max,
  hint,
}: NumberInputProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [focused, setFocused] = useState(false);
  const formattedValue = useMemo(() => formatWithCommas(value), [value]);
  const [draft, setDraft] = useState(() => formattedValue);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const emitChange = useCallback(
    (next: number) => {
      if (fieldKey !== undefined && onFieldChange) {
        onFieldChange(fieldKey, next);
      } else if (onChange) {
        onChange(next);
      }
    },
    [fieldKey, onFieldChange, onChange],
  );

  useEffect(() => {
    if (!focused) {
      setDraft(formattedValue);
    }
  }, [formattedValue, focused]);

  const handleChange = (raw: string) => {
    setDraft(raw);
    const res = parseAmount(raw);
    if (!res.ok || res.value === null) {
      setNote(null);
      setError(res.error ?? 'Enter a valid number.');
      return;
    }
    const parsed = res.value;
    setNote(res.note);
    if (parsed < min) {
      setError(`Minimum allowed is ${formatWithCommas(min)}.`);
      emitChange(min);
      return;
    }
    if (max !== undefined && parsed > max) {
      setError(`Maximum allowed is ${formatWithCommas(max)}.`);
      emitChange(max);
      return;
    }
    setError(null);
    emitChange(parsed);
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
          suppressHydrationWarning
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          value={focused ? draft : formattedValue}
          onFocus={() => {
            setFocused(true);
            setDraft(Number.isFinite(value) ? String(value) : '0');
          }}
          onBlur={() => {
            setFocused(false);
            setError(null);
            setDraft(formattedValue);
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
      {!error && note && (
        <p className="text-xs font-medium text-[#5C544B] dark:text-white/75">
          {note}
        </p>
      )}
      {hint && (
        <p className="text-xs text-[#5C544B] dark:text-white/65">{hint}</p>
      )}
    </div>
  );
});
