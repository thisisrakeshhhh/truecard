import type { ReactNode } from 'react';

export function KeyTakeaway({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 rounded-3xl border border-[#E3DACF] bg-[#FBF9F6] p-5 sm:p-6 dark:border-white/12 dark:bg-white/[0.04]">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#B03A20] dark:text-[#E9876C]">
        Key Takeaways
      </p>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-[#16130F] dark:text-white/85">
        {children}
      </div>
    </div>
  );
}
