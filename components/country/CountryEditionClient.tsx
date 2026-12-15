'use client';

import { useState } from 'react';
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
        <TrueCostCalculator country={country} />
      ) : (
        <PayoffCalculator country={country} />
      )}
    </div>
  );
}
