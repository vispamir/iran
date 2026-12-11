import type { Metadata, Viewport } from 'next';
import './globals.css';
import './theme.css';
import '@/components/iran.css';
import { SiteHeader } from '@/components/SiteHeader';
import { PageAnalytics } from '@/components/PageAnalytics';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001'),
  openGraph: { images: [{ url: '/images/brand/iran-unfolded-social.png', width: 1200, height: 630, alt: 'Iran Unfolded' }] },
  twitter: { card: 'summary_large_image', images: ['/images/brand/iran-unfolded-social.png'] },
  title: 'IRAN, Unfolded — A world within a country',
  description: 'Meet Iran through its landscapes, people, history, creativity and possibilities.',
};

export const viewport: Viewport = { colorScheme: 'light dark' };

const initializeTheme = `(() => {
  const key = 'iran-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    let savedTheme;
    try { savedTheme = window.localStorage.getItem(key); } catch {}
    document.documentElement.dataset.theme = savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : systemTheme.matches ? 'dark' : 'light';
  }
  applyTheme();
  systemTheme.addEventListener('change', applyTheme);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) applyTheme();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyTheme();
  });
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
      {/* Browser extensions can add body attributes before React hydrates (e.g. cz-shortcut-listen).
          Suppress only this element's mismatch; descendant checks remain enabled. */}
      <body suppressHydrationWarning>
        <a className="site-skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <PageAnalytics />
      </body>
    </html>
  );
}
