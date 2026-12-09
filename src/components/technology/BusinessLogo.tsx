'use client';

import { useState } from 'react';
import type { TechnologyEntry } from '@/data/technology/sectors';
import styles from './atlas.module.css';

export function BusinessLogo({ entry }: { entry: Pick<TechnologyEntry, 'name' | 'website' | 'logo'> & { logoBackground?: 'light' | 'dark' } }) {
  const [unavailable, setUnavailable] = useState(false);
  let source = entry.logo;
  if (!source && entry.website) {
    const domain = new URL(entry.website).hostname;
    source = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  }

  return (
    <span className={source && /-(?:official|corporate)\.webp$/.test(source) && !unavailable
      ? `${styles.businessLogo} ${styles.brandWordmark}` : styles.businessLogo}
      style={{ backgroundColor: entry.logoBackground === 'dark' ? '#173126' : entry.logoBackground === 'light' ? '#fff' : undefined }} aria-hidden="true">
      {source && !unavailable ? (
        <img src={source} alt="" width={32} height={32} loading="lazy" referrerPolicy="no-referrer"
          onLoad={event => {
            if (source.startsWith('https://www.google.com/s2/favicons') && event.currentTarget.naturalWidth <= 16) setUnavailable(true);
          }}
          onError={() => setUnavailable(true)} />
      ) : entry.name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase()}
    </span>
  );
}
