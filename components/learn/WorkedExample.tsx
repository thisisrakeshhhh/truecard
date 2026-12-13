import { Card } from '@/components/ui/Card';
import examplesData from '@/data/learn/examples.json';

interface WorkedExampleProps {
  id: string;
}

export function WorkedExample({ id }: WorkedExampleProps) {
  const example = examplesData[id as keyof typeof examplesData];
  if (!example) {
    return null;
  }

  return (
    <Card variant="dark" className="my-6">
      <h3 className="font-display text-lg font-semibold text-white">
        Worked Example: {example.title}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-white/75">
        {example.scenario}
      </p>
      <dl className="mt-4 divide-y divide-white/10 text-sm">
        {example.lines.map((line) => (
          <div
            key={line.label}
            className="flex items-center justify-between gap-4 py-2.5"
          >
            <dt className="text-white/75">{line.label}</dt>
            <dd className="font-semibold tabular-nums text-white">
              {line.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-2xl bg-white/[0.06] px-4 py-3 text-xs font-medium text-[#E9876C] ring-1 ring-white/10">
        {example.takeaway}
      </p>
    </Card>
  );
}
