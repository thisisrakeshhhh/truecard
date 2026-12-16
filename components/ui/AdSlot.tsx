interface AdSlotProps {
  variant?: 'leaderboard' | 'rectangle' | 'infeed';
  label?: string;
}

const sizeMap = {
  leaderboard: 'h-[90px] sm:h-[100px] overflow-hidden',
  rectangle: 'h-[250px] overflow-hidden',
  infeed: 'h-[120px] overflow-hidden',
};

const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true';

/**
 * Fixed-height AdSense container to prevent Cumulative Layout Shift (CLS).
 * When ADS_ENABLED=false, reserves empty vertical space with no placeholder text.
 */
export function AdSlot({ variant = 'leaderboard', label = 'Advertisement' }: AdSlotProps) {
  if (!ADS_ENABLED) {
    return <div aria-hidden="true" className={`w-full ${sizeMap[variant]}`} />;
  }

  return (
    <aside
      aria-label={label}
      className={`flex w-full items-center justify-center rounded-2xl border border-dashed border-[#E3DACF] bg-[#FBF9F6] px-4 text-center text-xs font-medium tracking-wide text-[#857B70] dark:border-white/15 dark:bg-white/[0.03] dark:text-white/40 ${sizeMap[variant]}`}
    >
      <span>{label}</span>
    </aside>
  );
}
