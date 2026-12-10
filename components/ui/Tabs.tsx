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
      className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80"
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
            className={`relative rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              isActive
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-slate-800"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
