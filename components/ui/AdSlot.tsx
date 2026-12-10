interface AdSlotProps {
  variant?: 'leaderboard' | 'rectangle' | 'infeed';
  label?: string;
}

const sizeMap = {
  leaderboard: 'min-h-[90px] sm:min-h-[100px]',
  rectangle: 'min-h-[250px]',
  infeed: 'min-h-[120px]',
};

/**
 * Fixed-height AdSense container to prevent Cumulative Layout Shift (CLS).
 */
export function AdSlot({ variant = 'leaderboard', label = 'Advertisement' }: AdSlotProps) {
  return (
    <aside
      aria-label={label}
      className={`flex w-full items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-slate-100/50 px-4 text-center text-xs font-medium tracking-wide text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600 ${sizeMap[variant]}`}
    >
      <span>{label} — Reserved Ad Space</span>
    </aside>
  );
}
