import type { Metadata } from 'next';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ResearchDiagram } from '@/components/technology/ResearchDiagram';
import { readTechnologyResearch } from '@/data/technology/read-atlas';
import styles from '@/components/technology/atlas.module.css';

export const metadata: Metadata = {
  title: 'Technology Atlas Research | Iran Unfolded',
  description: 'Methodology, corporate families, financial disclosures and sources for the technology business atlas.',
  alternates: { canonical: '/technology/research/' },
};

export default async function TechnologyResearchPage() {
  const sections = await readTechnologyResearch();

  return (
    <article className={`${styles.atlas} ${styles.research}`}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/technology/">Technology business atlas</Link> / <span aria-current="page">Research</span>
      </nav>
      <header>
        <p className={styles.eyebrow}>Research snapshot · 8 December 2026</p>
        <h1>Methodology &amp; sources</h1>
        <p>Explore the atlas scope, disclosure notes, corporate families and research references. Ownership, operating status and website information reflect the working research snapshot.</p>
      </header>
      {sections.map(({ title, markdown }, index) => (
        <details key={title} open={index === 0}>
          <summary>{title}</summary>
          <div className={styles.researchBody}>
            <Markdown remarkPlugins={[remarkGfm]} components={{
              pre: ({ children, node }) => {
                const code = node?.children[0];
                if (code?.type === 'element' && (code.properties.className as string[] | undefined)?.includes('language-mermaid')) {
                  const source = code.children[0];
                  if (source?.type === 'text') return <ResearchDiagram source={source.value} />;
                }
                return <pre>{children}</pre>;
              },
              table: ({ children }) => <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={`${title} table`}><table>{children}</table></div>,
            }}>{markdown}</Markdown>
          </div>
        </details>
      ))}
    </article>
  );
}
