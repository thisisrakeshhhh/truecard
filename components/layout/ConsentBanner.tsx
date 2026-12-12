'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true';

/**
 * Cookie/consent banner placeholder for future ad serving.
 * Remains completely hidden while ADS_ENABLED=false.
 */
export function ConsentBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (!ADS_ENABLED || dismissed) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie and advertising consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-[#E3DACF] bg-[#16130F] p-4 text-xs text-white shadow-2xl ring-1 ring-white/15"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed text-white/80">
          This site uses advertising cookies when ads are enabled. Your
          calculator inputs never leave your browser.
        </p>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="inverted"
            size="sm"
            onClick={() => setDismissed(true)}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
