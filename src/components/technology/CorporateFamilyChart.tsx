'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CorporateMember } from '@/data/technology/read-atlas';
import { BusinessLogo } from './BusinessLogo';
import styles from './atlas.module.css';

export function CorporateFamilyChart({ families }: { families: { name: string; website?: string; logo?: string; members: CorporateMember[] }[] }) {
  const [selected, setSelected] = useState(0);
  const family = families[selected];
  if (!family) return null;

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
          {(family.logo || family.website) && <BusinessLogo key={family.name} entry={family} />}
          <span>{family.name}</span>
        </div>
        <div className={styles.familyBranches}>
          <p className={styles.chartCount} role="status">{family.members.length} connections</p>
          {!family.members.length && <p className={styles.chartNote}>No businesses listed yet.</p>}
          <ul className={styles.chartBusinesses} aria-label={`Businesses linked to ${family.name}`}>
            {family.members.map((member, index) => {
              const body = <>
                <BusinessLogo entry={{ ...member, website: member.useWebsiteIcon ? member.website : undefined }} />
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
