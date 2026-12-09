import type { Metadata } from 'next';
import { IndustryMap } from '@/components/technology/IndustryMap';
import styles from '@/components/technology/technology.module.css';

export const metadata: Metadata = {
  title: 'Iran’s Industrial Landscape | Iran Unfolded',
  description: 'Explore the industries of Iran across ten regions on an interactive map.',
  alternates: { canonical: '/industries/' },
};

export default function IndustriesPage() {
  return (
    <article className={styles.page} lang="en" dir="ltr">
      <header className={styles.intro}>
        <h1>Iran’s industrial <em>landscape.</em></h1>
        <p>Explore the industries of ten regions, from the Caspian coast to the Persian Gulf. Select a region to see its provinces and industries.</p>
      </header>
      <IndustryMap />
    </article>
  );
}
