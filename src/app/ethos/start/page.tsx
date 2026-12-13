import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Sprout } from 'lucide-react';
import ethos from '../ethos.module.css';
import s from './garden.module.css';
import { Pavilion } from './Pavilion';
import { GardenDrawingExperience } from './Experience';

export const metadata: Metadata = {
  title: 'Draw Your Garden — Iranian Ethos — Iran, Unfolded',
  description:
    'With a pen and a sheet of paper, create a small Persian garden of your own in five simple steps.',
  alternates: { canonical: '/ethos/start/' },
};

function GardenIntroduction() {
  return (
    <section className={s.hero}>
      <div>
        <p className={ethos.label}>The journey · Step 01</p>
        <h1>Draw Your Garden.</h1>
        <p className={s.subtitle}>Let’s begin with your garden.</p>
        <p>
          This is the first hands-on step of your journey. With a pen and a sheet of paper, you will create a
          small Persian garden of your own.
        </p>
        <p>No app. No account. Just you.</p>
      </div>
      <Pavilion />
    </section>
  );
}

function PersianGardenConcept() {
  return (
    <section className={s.concept}>
      <div>
        <p className={ethos.label}>The Persian Garden</p>
        <h2>A Garden of Balance and Harmony.</h2>
        <p>The Persian garden brings together geometry, nature, water, and human presence.</p>
        <p>
          Its four connected quarters create a sense of balance, while flowing water connects the different
          parts into a living whole.
        </p>
        <p>
          In Iranian Ethos, this garden becomes a metaphor for the values we cultivate throughout our lives.
        </p>
      </div>
      <figure>
        <svg
          viewBox="-105 -105 210 210"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <rect x="-99" y="-99" width="198" height="198" />
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M8 21V91H91V8H21ZM14 26V85H85V14H26Z" />
              <path d="M0 21V99M-4 95H4" />
              {[29, 49, 69].map((x) =>
                [29, 49, 69].map((y) => <circle key={x + y * 100} cx={x} cy={y} r="4" strokeWidth="1" />),
              )}
            </g>
          ))}
          <path d="M-9-21H9L21-9V9L9 21H-9L-21 9V-9Z" />
          <circle r="14" />
          <circle r="4" />
        </svg>
        <figcaption>Chahar Bagh</figcaption>
      </figure>
    </section>
  );
}

function GardenDownloadCTA() {
  return (
    <section className={s.cta}>
      <Sprout aria-hidden size={48} strokeWidth={1.2} />
      <p className={ethos.label}>Continue the journey</p>
      <h2>You already have a beautiful garden.</h2>
      <p className={s.subtitle}>Would you like it to grow?</p>
      <p>
        Bring your garden to life through everyday actions, Persian poetry, music, literature, and meaningful
        reflections.
      </p>
      <p>
        Every act of kindness, every moment of understanding, and every new beginning can become something
        beautiful in your garden.
      </p>
      <p>Continue your journey with the Iranian Ethos app.</p>
      <ul aria-label="Iranian Ethos app availability">
        {/* Platform marks from Simple Icons (CC0). */}
        {[
          { icon: 'apple', action: 'Download on the', name: 'App Store' },
          { icon: 'googleplay', action: 'GET IT ON', name: 'Google Play' },
          { icon: 'pwa', action: 'Open the', name: 'PWA' },
        ].map(({ icon, action, name }) => (
          <li key={name}>
            <button type="button" disabled>
              <Image
                src={`/images/ethos/platforms/${icon}.svg`}
                width={icon === 'pwa' ? 44 : 30}
                height={32}
                alt=""
              />
              <span>
                <small>{action}</small> {name}
              </span>
            </button>
            <small>Currently unavailable</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function EthosStartPage() {
  return (
    <div className={`${ethos.page} ${s.page}`}>
      <div className={`${ethos.shell} ${s.shell}`}>
        <nav className={s.crumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/ethos/">Iranian Ethos</Link> /{' '}
          <span aria-current="page">Draw Your Garden</span>
        </nav>
        <GardenIntroduction />
        <PersianGardenConcept />
        <GardenDrawingExperience />
        <GardenDownloadCTA />
      </div>
    </div>
  );
}
