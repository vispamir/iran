import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, ChevronDown, CircleDashed, DoorOpen, Globe, Heart,
  Infinity as InfinityIcon, Layers, Leaf, MoonStar, Mountain, Scale,
  Sprout, Sun, Users, Wind,
} from 'lucide-react';
import { copy } from './copy';
import styles from './ethos.module.css';

const sections = ['the-ethos', 'values', 'manifesto', 'voices'];
const distinctionIcons = [Leaf, MoonStar, Layers];
const valueIcons = [null, Sun, Mountain, DoorOpen, Heart, InfinityIcon, Wind, CircleDashed];
const principleIcons = [Globe, Users, Scale, Sprout];

export const metadata: Metadata = {
  title: 'Iranian Ethos — Iran, Unfolded',
  description: copy.valuesIntro,
  alternates: { canonical: '/ethos/' },
};

function Rosette({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor">
      <circle cx="50" cy="31" r="27" />
      <circle cx="69" cy="50" r="27" />
      <circle cx="50" cy="69" r="27" />
      <circle cx="31" cy="50" r="27" />
    </svg>
  );
}

function Phoenix() {
  return (
    <svg aria-hidden="true" className={styles.phoenix} viewBox="0 0 180 106" fill="none"
      stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M36 5c13 16 34 20 53 29 16 8 28 20 31 36M36 5c1 12 13 24 31 32l24 11M45 28c1 9 15 20 36 27l17 7M53 43c8 13 26 20 47 24M59 57c7 9 23 15 43 15M69 70c9 6 21 7 34 7" />
      <path d="M120 66c9-5 15-15 19-29 3-10 8-18 15-22l-12 2c-3-3-8-2-12 0l-12 4c8 0 12 2 14 6-11 8-12 25-11 38 0 6-4 10-12 14-16 7-27 10-46 9M138 21h.3M147 18c-9 8-12 24-16 35-6 17-17 23-32 26" />
      <path d="M112 77C82 72 39 55 9 80c26-14 52-8 79-2M106 80C73 74 43 80 25 99c16-11 40-16 66-16M106 82C84 83 69 90 60 102c15-11 34-14 47-19M98 84c17 3 26 2 37-2" />
    </svg>
  );
}

function Portraits({ group }: { group: 'hero' | 'voices' }) {
  const hero = group === 'hero';
  return (
    <div aria-hidden="true" className={`${styles.portraits} ${hero ? styles.heroPortraits : styles.voicesPortraits}`}>
      {Array.from({ length: hero ? 7 : 6 }, (_, index) => (
        <div className={styles.portrait} key={index}>
          <Image
            src={`/images/ethos/${group}-${index + 1}.webp`}
            alt=""
            fill
            loading={hero ? 'eager' : 'lazy'}
            unoptimized
          />
        </div>
      ))}
    </div>
  );
}

export default function EthosPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <Link href="/" className={styles.home}>IRAN, <em>Unfolded</em></Link>
            <a href="#the-ethos" className={styles.wordmark}><Sprout aria-hidden="true" />{copy.title}</a>
          </div>
          <nav aria-label={copy.navigationLabel} className={styles.nav}>
            {sections.map((id, index) => <a key={id} href={`#${id}`}>{copy.navigation[index]}</a>)}
          </nav>
          <div className={styles.headerActions}>
            <a href="#begin" className={styles.button}>{copy.begin}</a>
            <span className={styles.language} aria-label="English">
              <Globe aria-hidden="true" /> EN
            </span>
          </div>
        </header>

        <section id="the-ethos" className={styles.hero} aria-labelledby="ethos-title">
          <div className={styles.heroCopy}>
            <p className={styles.label}>{copy.eyebrow}</p>
            <h1 id="ethos-title">{copy.title}.</h1>
            <p className={styles.tagline}>{copy.tagline.map(line => <span key={line}>{line}</span>)}</p>
            <p className={styles.introduction}>{copy.introduction}</p>
            <ul className={styles.distinctions}>
              {distinctionIcons.map((Icon, index) => (
                <li key={copy.distinctions[index]}><Icon aria-hidden="true" />{copy.distinctions[index]}</li>
              ))}
            </ul>
            <p>{copy.heroClosing}</p>
            <a className={styles.button} href="#begin">{copy.journey}<ArrowRight aria-hidden="true" /></a>
          </div>
          <Portraits group="hero" />
        </section>

        <section className={styles.essence} aria-labelledby="ethos-essence">
          <div>
            <p className={styles.label}>{copy.essenceLabel}</p>
            <h2 id="ethos-essence">{copy.essenceTitle}</h2>
          </div>
          <div className={styles.essenceCopy}>
            {copy.essence.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <Rosette className={styles.essenceMark} />
        </section>

        <section id="voices" className={styles.idea} aria-labelledby="ethos-idea">
          <div className={styles.ideaCopy}>
            <p className={styles.label}>{copy.ideaLabel}</p>
            <h2 id="ethos-idea">{copy.ideaTitle}</h2>
            <p>{copy.idea}</p>
          </div>
          <Portraits group="voices" />
        </section>

        <section id="values" className={styles.values} aria-labelledby="ethos-values">
          <p className={styles.label}>{copy.valuesLabel}</p>
          <h2 id="ethos-values">{copy.valuesTitle}</h2>
          <p>{copy.valuesIntro}</p>
          <ul className={styles.valueGrid}>
            {copy.values.map(([title, description, practice], index) => {
              const Icon = valueIcons[index];
              return (
                <li key={title}>
                  <details className={styles.value}>
                    <summary>
                      <span className={styles.valueMark}>{Icon ? <Icon aria-hidden="true" /> : <Rosette />}</span>
                      <span className={styles.valueTitle}>{title}</span>
                      <span className={styles.valueDescription}>{description}</span>
                      <ChevronDown className={styles.valueChevron} aria-hidden="true" />
                    </summary>
                    <p className={styles.practice}>{practice}</p>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="manifesto" className={styles.manifesto} aria-labelledby="ethos-manifesto">
          <Phoenix />
          <div className={styles.manifestoHeading}>
            <p className={styles.label}>{copy.manifestoLabel}</p>
            <h2 id="ethos-manifesto">{copy.manifestoTitle.map(line => <span key={line}>{line}</span>)}</h2>
          </div>
          <ul>
            {copy.manifesto.map(line => <li key={line}>{line}</li>)}
          </ul>
        </section>

        <section className={styles.principles} aria-labelledby="ethos-principles">
          <h2 id="ethos-principles" className={styles.label}>{copy.principlesLabel}</h2>
          <ul>
            {copy.principles.map(([title, description], index) => {
              const Icon = principleIcons[index];
              return (
                <li key={title}>
                  <Icon aria-hidden="true" />
                  <div><h3>{title}</h3><p>{description}</p></div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="begin" className={styles.journey} aria-labelledby="ethos-journey">
          <h2 id="ethos-journey">{copy.journey}.</h2>
          <p>{copy.journeyIntro}</p>
          <a className={styles.button} href="#values">{copy.start}<ArrowRight aria-hidden="true" /></a>
        </section>
      </div>
    </div>
  );
}
