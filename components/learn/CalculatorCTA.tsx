import { ArrowRight, Calculator } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface CalculatorCTAProps {
  target?: 'calculator' | 'payoff' | 'flow' | 'in' | 'us' | 'uk' | 'ca' | 'au' | 'ae';
  query?: string;
  title?: string;
  description?: string;
}

export function CalculatorCTA({
  target = 'calculator',
  query = '',
  title = 'Run your own numbers',
  description = 'Adjust fees, APR, spend, and tax rates in your browser. Your calculator inputs never leave your browser.',
}: CalculatorCTAProps) {
  const href = `/${target}${query ? `?${query.replace(/^\?/, '')}` : ''}`;

  return (
    <Card variant="cream" className="my-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B03A20] dark:text-[#E9876C]">
            <Calculator className="h-3.5 w-3.5" />
            <span>Interactive Calculator</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-[#524B43] dark:text-white/75">
            {description}
          </p>
        </div>
        <Link href={href} className="shrink-0">
          <Button variant="primary" size="md">
            Open Calculator
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
