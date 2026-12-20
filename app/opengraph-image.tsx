import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand';

export const dynamic = 'force-static';
export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#16130F',
          color: '#F4F1EC',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '9999px',
              backgroundColor: '#C2462A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            T
          </div>
          <span style={{ fontSize: '30px', fontWeight: 700 }}>{SITE_NAME}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              maxWidth: '980px',
            }}
          >
            See what your credit card really costs every year.
          </div>
          <div
            style={{
              fontSize: '26px',
              color: '#B5ADA3',
              maxWidth: '880px',
            }}
          >
            Revolving APR • Annual &amp; Late Fees • Forex Markup • GST/VAT • Payoff Planner
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '16px',
            fontSize: '18px',
            color: '#E9876C',
            fontWeight: 600,
          }}
        >
          <span>US • UK • Canada • Australia • India • UAE</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
