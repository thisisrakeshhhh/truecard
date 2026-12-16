'use client';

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

export function Tabs({ tabs, activeId, onChange }: TabsProps) {
  return (
    <div
      role="tablist"
      className="inline-flex max-w-full flex-wrap gap-2 rounded-2xl border border-[#E3DACF] bg-[#ECE5DC]/60 p-1.5 sm:rounded-full dark:border-white/15 dark:bg-white/[0.06]"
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
            className={`min-h-[44px] rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
                : 'text-[#524B43] hover:text-[#16130F] dark:text-white/75 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
