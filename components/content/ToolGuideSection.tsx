import { Accordion, type AccordionItem } from '@/components/ui/Accordion';
import { AdSlot } from '@/components/ui/AdSlot';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';

interface WorkedExample {
  title: string;
  scenario: string;
  lines: Array<{ label: string; value: string }>;
  takeaway: string;
}

interface ToolGuideSectionProps {
  howItWorks: string[];
  workedExample: WorkedExample;
  tips: string[];
  faqs: AccordionItem[];
  lastUpdated: string;
}

export function ToolGuideSection({
  howItWorks,
  workedExample,
  tips,
  faqs,
  lastUpdated,
}: ToolGuideSectionProps) {
  return (
    <section className="mt-14 space-y-12">
      <AdSlot variant="leaderboard" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
            How It Works
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#6B635A] dark:text-white/70">
            {howItWorks.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Card>

        <Card variant="dark">
          <h2 className="font-display text-xl font-semibold text-white">
            Worked Example: {workedExample.title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-white/65">
            {workedExample.scenario}
          </p>
          <dl className="mt-4 divide-y divide-white/10 text-sm">
            {workedExample.lines.map((line) => (
              <div
                key={line.label}
                className="flex items-center justify-between py-2.5"
              >
                <dt className="text-white/70">{line.label}</dt>
                <dd className="font-semibold tabular-nums text-white">
                  {line.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-2xl bg-white/[0.06] px-4 py-3 text-xs font-medium text-[#E9876C] ring-1 ring-white/10">
            {workedExample.takeaway}
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
          Practical Ways to Cut Your Card Cost
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-[#3E3730] dark:text-white/75">
          {tips.map((tip) => (
            <li
              key={tip}
              className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.04]"
            >
              {tip}
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
            Questions
          </h2>
          <p className="mt-2 text-sm text-[#6B635A] dark:text-white/60">
            Clear answers on how interest, fees, and rewards interact.
          </p>
        </div>
        <div className="lg:col-span-8">
          <Accordion items={faqs} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] p-4 text-xs leading-relaxed text-[#6B635A] dark:border-white/12 dark:bg-white/[0.04] dark:text-white/60">
        <strong className="font-semibold text-[#16130F] dark:text-white">
          Educational Disclaimer:
        </strong>{' '}
        {SITE_NAME} provides estimates for educational and budgeting purposes only
        and does not constitute financial, tax, or legal advice. Actual bank
        charges depend on daily average balance methods, minimum fee floors, and
        your specific cardholder agreement.{' '}
        <span className="font-medium">Last updated: {lastUpdated}.</span>
      </div>
    </section>
  );
}
