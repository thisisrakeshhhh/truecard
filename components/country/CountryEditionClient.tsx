'use client';

import { Suspense, useState } from 'react';
import { PayoffCalculator } from '@/components/calculator/PayoffCalculator';
import { TrueCostCalculator } from '@/components/calculator/TrueCostCalculator';
import { Tabs } from '@/components/ui/Tabs';
import type { CountryConfig } from '@/data/countries';

export function CountryEditionClient({ country }: { country: CountryConfig }) {
  const [activeTab, setActiveTab] = useState<'true-cost' | 'payoff'>('true-cost');

  return (
    <div className="space-y-6">
      <Tabs
        layoutId={`country-tab-${country.code}`}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'true-cost' | 'payoff')}
        tabs={[
          { id: 'true-cost', label: `${country.shortName} True Cost Calculator` },
          { id: 'payoff', label: `${country.shortName} Debt Payoff Simulator` },
        ]}
      />

      {activeTab === 'true-cost' ? (
        <Suspense
          fallback={
            <div className="h-96 rounded-2xl border border-slate-200/70 bg-white/50 p-8 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
              Loading {country.shortName} calculator…
            </div>
          }
        >
          <TrueCostCalculator country={country} />
        </Suspense>
      ) : (
        <PayoffCalculator country={country} />
      )}
    </div>
  );
}
