import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  glow?: 'teal' | 'violet' | 'none';
  padding?: 'sm' | 'md' | 'lg';
}

const padMap = {
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const glowMap = {
  teal: 'shadow-[0_0_40px_-14px_rgba(45,212,191,0.3)]',
  violet: 'shadow-[0_0_40px_-14px_rgba(167,139,250,0.3)]',
  none: 'shadow-lg shadow-slate-950/5 dark:shadow-slate-950/40',
};

export function Card({
  children,
  glow = 'none',
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-slate-900/65 ${padMap[padding]} ${glowMap[glow]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
