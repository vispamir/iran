'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { technologySectors, type TechnologyEntry, type TechnologySector } from '@/data/technology/sectors';
import styles from './atlas.module.css';

import { BusinessLogo } from './BusinessLogo';

export function EcosystemChart({ entries }: { entries: TechnologyEntry[] }) {
  const [sector, setSector] = useState<TechnologySector>(technologySectors[0].id);
  const [category, setCategory] = useState('');
  const activeSector = technologySectors.find(item => item.id === sector);
  const sectorEntries = entries.filter(entry => entry.sector === sector);
  const categories = [...new Set(sectorEntries.map(entry => entry.category))];
  const activeCategory = category || categories[0];
  const businesses = sectorEntries.filter(entry => entry.category === activeCategory);

  return (
    <section id="ecosystem-chart" className={styles.chart} aria-labelledby="ecosystem-chart-title">
      <p className={styles.eyebrow}>Ecosystem map</p>
      <h2 id="ecosystem-chart-title">Technology ecosystem chart</h2>
      <p className={styles.chartIntro}>Select a sector and subsector to explore its companies, brands and institutions.</p>

      <div className={styles.chartTree}>
        <div className={styles.chartRoot}>Iran’s technology ecosystem</div>
        <ul className={styles.chartBranches} aria-label="Ecosystem sectors">
          {technologySectors.map(item => (
            <li key={item.id}>
              <button type="button" aria-pressed={sector === item.id} aria-controls="ecosystem-branch"
                onClick={() => { setSector(item.id); setCategory(''); }}>{item.name}</button>
            </li>
          ))}
        </ul>
        <div id="ecosystem-branch" className={styles.chartBranch}>
          <div className={styles.chartBranchHeading}>
            <h3>{activeSector?.name}</h3>
            <label>Subsector
              <select value={activeCategory} onChange={event => setCategory(event.target.value)}>
                {categories.map(name => <option key={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <p role="status" className={styles.chartCount}>{businesses.length} entries in {activeCategory}</p>
          <ul className={styles.chartBusinesses} aria-label={activeCategory}>
            {businesses.map((entry, index) => {
              const body = <><BusinessLogo entry={entry} /><span dir="auto">{entry.name}</span></>;
              return (
                <li key={`${entry.category}/${entry.name}/${index}`}>
                  {entry.website ? (
                    <a href={entry.website}>{body}<ArrowUpRight size={14} aria-hidden="true" /></a>
                  ) : <div>{body}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className={styles.chartNote}>Brand marks come from company profiles and website icons. Initials appear when a mark is unavailable.</p>
    </section>
  );
}
