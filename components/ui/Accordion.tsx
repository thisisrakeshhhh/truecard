'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

export interface AccordionItem {
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
}

export function Accordion({ items }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E3DACF] border-y border-[#E3DACF] dark:divide-white/12 dark:border-white/12">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm sm:text-base font-semibold text-[#16130F] transition-colors hover:text-[#C2462A] dark:text-white dark:hover:text-[#E9876C] cursor-pointer"
            >
              <span>{item.question}</span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E3DACF] bg-white text-[#C2462A] transition-transform duration-200 dark:border-white/15 dark:bg-white/10 dark:text-[#E9876C] ${
                  isOpen ? 'rotate-45' : ''
                }`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <div
              className={`grid transition-all duration-200 ${
                isOpen
                  ? 'grid-rows-[1fr] pb-5 opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden pr-10 text-sm leading-relaxed text-[#6B635A] dark:text-white/70">
                {item.answer}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
