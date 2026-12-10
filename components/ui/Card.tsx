import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'white' | 'cream' | 'dark';
  glow?: 'teal' | 'violet' | 'none';
  padding?: 'sm' | 'md' | 'lg';
}

const padMap = {
  sm: 'p-4',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-8',
};

const variantMap = {
  white:
    'border border-[#E3DACF] bg-white text-[#16130F] dark:border-white/12 dark:bg-[#1E1A15] dark:text-[#F4F1EC]',
  cream:
    'border border-[#ECE5DC] bg-[#FBF9F6] text-[#16130F] dark:border-white/10 dark:bg-[#1A1713] dark:text-[#F4F1EC]',
  dark: 'border border-white/10 bg-[#16130F] text-white',
};

export function Card({
  children,
  variant = 'white',
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-3xl transition-colors ${variantMap[variant]} ${padMap[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
