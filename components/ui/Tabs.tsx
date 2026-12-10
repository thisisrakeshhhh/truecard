'use client';

import { motion } from 'framer-motion';

export interface TabOption {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  layoutId = 'truecard-tab',
}: TabsProps) {
  return (
    <div
      role="tablist"
      className="inline-flex flex-wrap gap-1 rounded-full border border-[#E3DACF] bg-[#ECE5DC]/60 p-1 dark:border-white/15 dark:bg-white/[0.06]"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              isActive
                ? 'text-white'
                : 'text-[#6B635A] hover:text-[#16130F] dark:text-white/65 dark:hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-full bg-[#16130F] dark:bg-[#C2462A]"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
