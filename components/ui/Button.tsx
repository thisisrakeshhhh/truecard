import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'inverted' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const variants = {
  primary:
    'bg-[#B03A20] text-white hover:bg-[#96301A] focus-visible:ring-[#B03A20]',
  secondary:
    'bg-[#16130F] text-white hover:bg-black dark:bg-[#F4F1EC] dark:text-[#16130F] dark:hover:bg-white focus-visible:ring-[#16130F]',
  outline:
    'ring-1 ring-[#16130F] text-[#16130F] hover:bg-[#16130F] hover:text-white dark:ring-white/25 dark:text-white dark:hover:bg-white dark:hover:text-[#16130F] focus-visible:ring-[#16130F]',
  inverted:
    'bg-white text-[#16130F] hover:bg-white/90 focus-visible:ring-white',
  ghost:
    'text-[#6B635A] hover:bg-[#ECE5DC]/60 hover:text-[#16130F] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white focus-visible:ring-[#C2462A]',
};

const sizes = {
  sm: 'min-h-[44px] px-4 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      suppressHydrationWarning
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
