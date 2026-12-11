'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import outline from '@/data/peoples/outline.json';
import { festivals } from '@/data/heritage/festivals';

export function HeritageAtlas() {
  const [active, setActive] = useState(festivals[0].id);
  const [preview, setPreview] = useState<string | null>(null);
  const highlighted = preview ?? active;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const line = window.innerHeight * 0.45;
      const current = festivals.find(festival => {
        const bounds = document.getElementById(festival.id)?.getBoundingClientRect();
        return bounds && bounds.top <= line && bounds.bottom > line;
      });
      if (current) setActive(current.id);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const syncHash = () => {
      const festival = festivals.find(item => `#${item.id}` === window.location.hash);
      if (festival) setActive(festival.id);
    };
    syncHash();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', syncHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', syncHash);
    };
  }, []);

  function visit(event: MouseEvent<HTMLAnchorElement | SVGAElement>, id: string) {
    // Keep ordinary anchor behaviour for modified clicks and opening a new tab.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    setActive(id);
    setPreview(null);
    window.history.pushState(null, '', `#${id}`);
    section.focus({ preventScroll: true });
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }

  return <div className="ih-page">
    <header className="ih-hero">
      <Image className="ih-hero-image" src="/images/heritage/passed-from-hand-to-hand.webp"
        alt="An older woman's hands guiding a younger woman's hand on a traditional daf drum"
        width={1942} height={809} sizes="(max-width: 700px) 100vw, 96vw" preload />
      <div className="ih-hero-copy">
        <p className="ih-eyebrow">Culture, still unfolding</p>
        <h1>Intangible<br /><em>Heritage.</em></h1>
        <p className="ih-hero-intro">The songs, gestures and gatherings<br className="ih-desktop-break" /> we inherit — and make our own.</p>
        <a className="ih-hero-link" href="#celebration-map" aria-label="Find a celebration on the map"><ArrowDown size={18} /></a>
      </div>
      <p className="ih-hero-caption">Passed from hand to hand.</p>
    </header>

    <section className="ih-map-row ih-container" id="celebration-map" aria-labelledby="ih-map-heading">
      <div className="ih-map">
        <span className="ih-north" aria-hidden="true">N<span>↑</span></span>
        <svg viewBox="65 50 565 490" aria-labelledby="ih-map-title ih-map-description">
          <title id="ih-map-title">A living landscape</title>
          <desc id="ih-map-description">A map of Iran. Select a celebration marker to move to its story below. Locations are approximate.</desc>
          <path d={outline} className="ih-map-land" />
          {festivals.map((festival, index) => {
            const [x, y] = festival.mapPoint;
            const selected = highlighted === festival.id;
            return <a key={festival.id} href={`#${festival.id}`} className={`ih-map-pin${selected ? ' is-active' : ''}`}
              aria-label={`Go to ${festival.name}`} aria-current={active === festival.id ? 'location' : undefined}
              onClick={event => visit(event, festival.id)}
              onMouseEnter={() => setPreview(festival.id)} onMouseLeave={() => setPreview(null)}
              onFocus={() => setPreview(festival.id)} onBlur={() => setPreview(null)}>
              <title>{festival.name}</title>
              <g transform={`translate(${x} ${y})`} style={{ '--ih-delay': `${index * -0.46}s` } as React.CSSProperties}>
                <circle className="ih-pin-hit" r="26" />
                <circle className="ih-pin-halo" r="16" />
                <circle className="ih-pin-pulse" r="13" />
                <circle className="ih-pin-dot" r="7" />
              </g>
            </a>;
          })}
        </svg>
      </div>
      <div className="ih-map-index">
        <h2 id="ih-map-heading">Find a <em>celebration</em></h2>
        <nav aria-label="Celebration stories">
          {festivals.map(festival => <a key={festival.id} href={`#${festival.id}`}
            className={highlighted === festival.id ? 'is-active' : undefined}
            aria-current={active === festival.id ? 'location' : undefined}
            onClick={event => visit(event, festival.id)}
            onMouseEnter={() => setPreview(festival.id)} onMouseLeave={() => setPreview(null)}
            onFocus={() => setPreview(festival.id)} onBlur={() => setPreview(null)}>
            <span>{festival.name}</span><ArrowRight size={22} strokeWidth={1.2} />
          </a>)}
        </nav>
      </div>
    </section>

    <div className="ih-stories ih-container">
      {festivals.map(festival => <article id={festival.id} key={festival.id}
        className={`ih-story ih-story-${festival.id}`} tabIndex={-1} aria-labelledby={`${festival.id}-title`}>
        <figure>
          <Image src={festival.image} alt={festival.alt} width={1536} height={1024}
            sizes="(max-width: 700px) 90vw, (max-width: 1050px) 55vw, 800px" />
        </figure>
        <div className="ih-story-copy">
          <p className="ih-eyebrow">{festival.region}</p>
          <h2 id={`${festival.id}-title`}>{festival.name}</h2>
          <p className="ih-story-description">{festival.description}</p>
        </div>
      </article>)}
    </div>

    <footer className="ih-footer ih-container">
      <p>Kept alive by being shared.</p>
      <Link href="/" className="ih-footer-logo" aria-label="Iran Unfolded home"><BrandLogo /></Link>
    </footer>
  </div>;
}
