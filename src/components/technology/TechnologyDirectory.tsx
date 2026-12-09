'use client';

import { useRef, useState } from 'react';
import { Activity, ArrowUpRight, Building2, Cpu, CreditCard, PanelsTopLeft, Search, Server, ShoppingBag } from 'lucide-react';
import { technologySectors, type TechnologyEntry, type TechnologySector } from '@/data/technology/sectors';
import styles from './atlas.module.css';
import { BusinessLogo } from './BusinessLogo';

const icons = { infrastructure: Server, enterprise: PanelsTopLeft, fintech: CreditCard, consumer: ShoppingBag, vertical: Activity, 'deep-tech': Cpu, capital: Building2 };
const pageSize = 24;

function searchText(value: string) {
  return value.toLowerCase().normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u0640\u200c]/g, '');
}

export function TechnologyDirectory({ entries }: { entries: TechnologyEntry[] }) {
  const [view, setView] = useState<'sectors' | 'directory'>('sectors');
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState<TechnologySector | ''>('');
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const showingResults = view === 'directory' || Boolean(query.trim());

  const terms = searchText(query).trim().split(/\s+/);
  const sectorEntries = entries.filter(entry => !sector || entry.sector === sector);
  const categories = [...new Set(sectorEntries.map(entry => entry.category))].sort((a, b) => a.localeCompare(b));
  const results = sectorEntries.filter(entry => {
    if (category && entry.category !== category) return false;
    const sectorInfo = technologySectors.find(item => item.id === entry.sector);
    const content = searchText([entry.name, entry.category, entry.notes, entry.website, sectorInfo?.name, sectorInfo?.description].join(' '));
    return terms.every(term => content.includes(term));
  });

  function selectSector(value: TechnologySector | '') {
    setSector(value);
    setCategory('');
    setLimit(pageSize);
  }

  function showSectors() {
    setView('sectors');
    setQuery('');
    selectSector('');
  }

  return (
    <section id="sectors" className={styles.directory} aria-labelledby="technology-directory-title">
      <div className={styles.directoryHeading}>
        <div>
          <p className={styles.eyebrow}>Sector directory</p>
          <h2 id="technology-directory-title">Explore the sectors</h2>
        </div>
        <label className={styles.search}>
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="Search companies or sectors" placeholder="Search companies or sectors" value={query}
            onChange={event => { setQuery(event.target.value); setLimit(pageSize); }} />
        </label>
      </div>

      <div className={styles.views} role="group" aria-label="Directory view">
        <button type="button" aria-pressed={!showingResults} onClick={showSectors}>All sectors</button>
        <button type="button" aria-pressed={showingResults} onClick={() => setView('directory')}>Company directory</button>
      </div>

      {showingResults ? (
        <div className={styles.results}>
          <h3 ref={resultsHeading} tabIndex={-1}>Company directory</h3>
          <div className={styles.filters}>
            <label>Sector
              <select value={sector} onChange={event => selectSector(event.target.value as TechnologySector | '')}>
                <option value="">All sectors</option>
                {technologySectors.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>Subsector
              <select value={category} onChange={event => { setCategory(event.target.value); setLimit(pageSize); }}>
                <option value="">All subsectors</option>
                {categories.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <p className={styles.resultCount} role="status">
            {results.length ? `Showing ${Math.min(limit, results.length)} of ${results.length} directory entries` : 'No entries match your search.'}
          </p>
          <ul className={styles.companyGrid}>
            {results.slice(0, limit).map((entry, index) => (
              <li key={`${entry.category}-${entry.name}-${index}`}>
                <small>{entry.category}</small>
                <div className={styles.companyTitle}><BusinessLogo entry={entry} /><h4 dir="auto">{entry.name}</h4></div>
                {entry.notes && <p>{entry.notes}</p>}
                {entry.financials && <details><summary>Financials and workforce</summary><p>{entry.financials}</p></details>}
                {entry.website && <a href={entry.website} aria-label={`Website for ${entry.name}`}>Website <ArrowUpRight size={15} aria-hidden="true" /></a>}
              </li>
            ))}
          </ul>
          {limit < results.length && <button type="button" className={styles.more} onClick={() => setLimit(limit + pageSize)}>Show more entries</button>}
        </div>
      ) : (
        <ul className={styles.sectorGrid}>
          {technologySectors.map(item => {
            const Icon = icons[item.id];
            return (
              <li key={item.id}>
                <button type="button" onClick={() => {
                  selectSector(item.id);
                  setView('directory');
                  requestAnimationFrame(() => resultsHeading.current?.focus({ preventScroll: true }));
                }}>
                  <Icon size={23} strokeWidth={1.65} aria-hidden="true" />
                  <ArrowUpRight className={styles.cardArrow} size={23} strokeWidth={1.65} aria-hidden="true" />
                  <span>{item.name}</span>
                  <small>{item.description}</small>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
