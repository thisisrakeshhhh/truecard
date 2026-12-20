import type { Metadata } from 'next';
import { Archivo, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { ConsentBanner } from '@/components/layout/ConsentBanner';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { getPublishedArticles } from '@/lib/learn/content';
import { hasPublishedWorldCountries } from '@/lib/world/regulators';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand';
import { SITE_URL } from '@/lib/seo';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: true,
  variable: '--font-sans',
});

const archivo = Archivo({
  subsets: ['latin'],
  weight: '600',
  display: 'swap',
  adjustFontFallback: true,
  preload: true,
  variable: '--font-display',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Discover what your credit card really costs each year after revolving APR interest, annual fees, late fees, foreign exchange markups, and taxes.',
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const hasPublishedLearn = getPublishedArticles().length > 0;
  const hasPublishedRegulators = hasPublishedWorldCountries();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${archivo.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('truecard-theme-v2')==='dark')document.documentElement.classList.add('dark');}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F4F1EC] font-sans text-[#16130F] antialiased dark:bg-[#16130F] dark:text-[#F4F1EC]">
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar
              showLearn={hasPublishedLearn}
              showRegulators={hasPublishedRegulators}
            />
            <main className="flex-1">{children}</main>
            <Footer
              showLearn={hasPublishedLearn}
              showRegulators={hasPublishedRegulators}
            />
          </div>
          <ConsentBanner />
        </ThemeProvider>
      </body>
    </html>
  );
}
