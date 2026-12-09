import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { TechnologyDirectory } from '@/components/technology/TechnologyDirectory';
import { EcosystemChart } from '@/components/technology/EcosystemChart';
import { CorporateFamilyChart } from '@/components/technology/CorporateFamilyChart';
import { readCorporateFamilies, readTechnologyEntries } from '@/data/technology/read-atlas';
import styles from '@/components/technology/atlas.module.css';

export const metadata: Metadata = {
  title: 'Technology Business Atlas | Iran Unfolded',
  description: 'Explore the companies, platforms and institutions that make up Iran’s technology economy.',
  alternates: { canonical: '/technology/' },
};

export default async function TechnologyPage() {
  const entries = await readTechnologyEntries();
  const families = await readCorporateFamilies(entries);

  return (
    <article className={styles.atlas}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/explore/">Explore Iran</Link> / <span aria-current="page">Technology business atlas</span>
      </nav>
      <header className={styles.hero}>
        <div>
          <p className={`${styles.eyebrow} ${styles.marker}`}>Technology business atlas</p>
          <h1>Iran’s technology <em>ecosystem.</em></h1>
          <p className={styles.lede}>Explore the companies, platforms and institutions that make up Iran’s technology economy.</p>
          <div className={styles.actions}>
            <a href="#sectors" className={styles.primary}>Browse sectors <ArrowDown size={17} aria-hidden="true" /></a>
            <Link href="/technology/research/" className={styles.secondary}>Methodology <ArrowUpRight size={14} aria-hidden="true" /></Link>
            <a href="#corporate-family-chart" className={styles.secondary}>Corporate families <ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </div>
        <img src="/images/technology/ecosystem-hero.svg" alt="" width="1600" height="800" className={styles.heroImage} fetchPriority="high" />
      </header>
      <TechnologyDirectory entries={entries} />
      <EcosystemChart entries={entries} />
      <CorporateFamilyChart families={families} />
      <footer className={styles.footer}>
        <Link href="/">Iran Unfolded</Link>
        <span>Research snapshot · <time dateTime="2026-12-08">8 December 2026</time></span>
      </footer>
    </article>
  );
}
