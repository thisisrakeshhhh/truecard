import { Accordion } from '@/components/ui/Accordion';
import type { ArticleFaq } from '@/lib/learn/content';

export function FaqSection({ faqs }: { faqs: ArticleFaq[] }) {
  if (!faqs || faqs.length === 0) return null;
  return (
    <section className="my-8 space-y-4">
      <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
        Frequently Asked Questions
      </h2>
      <Accordion items={faqs} />
    </section>
  );
}
