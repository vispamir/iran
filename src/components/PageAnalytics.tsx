'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { getAnalyticsContent } from '@/lib/analytics-content';

export function PageAnalytics() {
  const pathname = usePathname();
  const previous = useRef<{ pathname: string; url: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function track() {
      const { getBrowserAnalytics, logEvent } = await import('@/lib/firebase/client');
      const analytics = await getBrowserAnalytics();
      if (cancelled || !analytics || previous.current?.pathname === pathname) return;
      const pageLocation = new URL(pathname, window.location.origin).href;
      logEvent(analytics, 'page_view', {
        page_location: pageLocation,
        page_path: pathname,
        // Next.js may still be streaming metadata when the pathname commits.
        page_title: document.title || document.querySelector('main h1')?.textContent?.trim() || pathname,
        page_referrer: previous.current?.url ?? document.referrer,
        ...getAnalyticsContent(pathname),
      });
      previous.current = { pathname, url: pageLocation };
    }
    void track().catch(() => { /* Analytics must never interrupt page rendering. */ });
    return () => { cancelled = true; };
  }, [pathname]);

  return null;
}
