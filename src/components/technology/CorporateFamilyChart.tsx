'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CorporateFamily } from '@/data/technology/corporate-families';
import { BusinessLogo, type LogoPalette } from './BusinessLogo';
import styles from './atlas.module.css';

const palettes: LogoPalette[] = [
  { foreground: '#185b40', background: '#e8f3e9' },
  { foreground: '#245680', background: '#e8eff8' },
  { foreground: '#654087', background: '#f0eaf6' },
  { foreground: '#8a392d', background: '#faece5' },
  { foreground: '#785619', background: '#f8f1da' },
  { foreground: '#20646a', background: '#e2f2f0' },
];

export function CorporateFamilyChart({ families }: { families: CorporateFamily[] }) {
  const [selected, setSelected] = useState(0);
  const family = families[selected];
  if (!family) return null;
  const palette = palettes[Array.from(family.name).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % palettes.length];

  return (
    <section id="corporate-family-chart" className={styles.chart} aria-labelledby="corporate-family-title">
      <p className={styles.eyebrow}>Ownership &amp; investment</p>
      <h2 id="corporate-family-title">Corporate-family directory</h2>
      <p className={styles.chartIntro}>Explore operating brands, subsidiaries and venture portfolios. Each connection shows the relationship recorded in the atlas.</p>

      <div className={styles.chartTree}>
        <div className={styles.familyPicker}>
          <label>Corporate group or venture
            <select value={selected} onChange={event => setSelected(Number(event.target.value))}>
              {families.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <div className={`${styles.chartRoot} ${styles.familyRoot}`}>
          <BusinessLogo key={family.name} palette={palette} entry={{ ...family, website: undefined }} />
          <span>{family.name}</span>
        </div>
        <div className={styles.familyBranches}>
          <p className={styles.chartCount} role="status">{family.members.length} connections</p>
          {!family.members.length && <p className={styles.chartNote}>No businesses listed yet.</p>}
          <ul className={styles.chartBusinesses} aria-label={`Businesses linked to ${family.name}`}>
            {family.members.map((member, index) => {
              const body = <>
                <BusinessLogo palette={palette} entry={{ ...member, website: undefined }} />
                <span><strong dir="auto">{member.name}</strong>{member.sector && <small>{member.sector}</small>}</span>
              </>;
              return (
                <li key={`${family.name}/${member.name}/${index}`} className={styles.familyMember}>
                  {member.website ? <a href={member.website}>{body}<ArrowUpRight size={14} aria-hidden="true" /></a> : <div>{body}</div>}
                  <p>{member.relationship.replace(/\b[A-Z]+(?:_[A-Z]+)+\b/g, label => label.replaceAll('_', ' ').toLowerCase())}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className={styles.chartNote}><Link href="/technology/research/">View the corporate-family research and sources <ArrowUpRight size={13} aria-hidden="true" /></Link></p>
    </section>
  );
}
