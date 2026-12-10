import { Accordion, type AccordionItem } from '@/components/ui/Accordion';
import { AdSlot } from '@/components/ui/AdSlot';
import { Card } from '@/components/ui/Card';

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
    <section className="mt-12 space-y-10">
      <AdSlot variant="leaderboard" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            How It Works
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {howItWorks.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Card>

        <Card glow="violet">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Worked Example: {workedExample.title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {workedExample.scenario}
          </p>
          <dl className="mt-4 divide-y divide-slate-200/70 text-sm dark:divide-slate-800/70">
            {workedExample.lines.map((line) => (
              <div
                key={line.label}
                className="flex items-center justify-between py-2"
              >
                <dt className="text-slate-600 dark:text-slate-400">
                  {line.label}
                </dt>
                <dd className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {line.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 rounded-xl bg-violet-500/10 px-3.5 py-2.5 text-xs font-medium text-violet-700 dark:text-violet-300">
            {workedExample.takeaway}
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Practical Ways to Cut Your Card Cost
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 text-sm text-slate-600 dark:text-slate-300">
          {tips.map((tip) => (
            <li
              key={tip}
              className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
            >
              {tip}
            </li>
          ))}
        </ul>
      </Card>

      <div>
        <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <Accordion items={faqs} />
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-slate-100/60 p-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800/70 dark:bg-slate-900/40 dark:text-slate-400">
        <strong className="font-semibold text-slate-700 dark:text-slate-300">
          Educational Disclaimer:
        </strong>{' '}
        TrueCard provides estimates for educational and budgeting purposes only
        and does not constitute financial, tax, or legal advice. Actual bank
        charges depend on daily average balance methods, minimum fee floors, and
        your specific cardholder agreement.{' '}
        <span className="font-medium">Last updated: {lastUpdated}.</span>
      </div>
    </section>
  );
}
