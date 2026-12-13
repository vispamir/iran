'use client';
import { useEffect, useRef, useState } from 'react';
import localFont from 'next/font/local';
import { ArrowDown, Check } from 'lucide-react';
import ethos from '../ethos.module.css';
import s from './garden.module.css';
import { garden } from './geometry';
import { steps, quarters } from './steps';
import { timeline, type GardenState } from './timeline';
import { createRenderer } from './renderer';

const handwriting = localFont({ src: './fonts/caveat-latin-500-normal.woff2', weight: '500' });

function QuarterNames() {
  return (
    <svg
      aria-hidden="true"
      viewBox="-300 -300 600 600"
      textAnchor="middle"
      className={`${handwriting.className} ${s.quarterNames}`}
    >
      {quarters.map(([name], i) => (
        <text key={name} x={i % 2 ? 142 : -142} y={i < 2 ? -45 : 66}>
          {name}
        </text>
      ))}
    </svg>
  );
}

const drawings = garden.map(({ points, ...stroke }) => ({
  ...stroke,
  d: 'M' + points.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' '),
}));
// Reuse the same paths for short screens, the navigator and the WebGL fallback.
function GardenSymbols() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        {steps.map(({ id }, i) => (
          <g key={id} id={'garden-' + id}>
            {drawings.map(
              ({ start, width, layer, d }, j) =>
                Math.floor(start) === i && (
                  <path
                    key={j}
                    d={d}
                    style={{ strokeWidth: 'calc(var(--pen, 1.25) * ' + width + 'px)' }}
                    strokeDasharray={layer === 'flow' ? '18 16' : undefined}
                    opacity={layer === 'ripples' ? 0.3 : 1}
                  />
                ),
            )}
          </g>
        ))}
      </defs>
    </svg>
  );
}

function GardenStaticFallback({ stage }: { stage: number }) {
  return (
    <svg
      viewBox="-300 -300 600 600"
      aria-hidden="true"
      stroke="currentColor"
      strokeLinejoin="round"
      fill="none"
    >
      {steps.slice(0, stage).map(({ id }) => (
        <use key={id} href={'#garden-' + id} />
      ))}
    </svg>
  );
}

function GardenProgression({ active }: { active: number }) {
  return (
    <nav className={s.strip} aria-label="Jump to a drawing step">
      {steps.map(({ id, label }, i) => (
        <a
          key={id}
          aria-label={`Step ${i + 1}, ${label}`}
          aria-current={active === i ? 'step' : undefined}
          href={'#' + id}
        >
          <GardenStaticFallback stage={i + 1} />
          {label}
        </a>
      ))}
    </nav>
  );
}

export function GardenDrawingExperience() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [fallback, setFallback] = useState(true);
  useEffect(() => {
    const sheet = canvas.current!,
      list = cards.current!;
    const items = Array.from(list.children);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 720px)');
    const renderer = createRenderer(sheet);
    setFallback(!renderer);
    let state: GardenState = { ...timeline(-1, false), water: 0, wind: 0 };
    let lastSelected = -1,
      frame = 0,
      last = 0,
      visible = false,
      dirty = true;
    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render);
    }
    function update() {
      dirty = true;
      schedule();
    }
    function resize() {
      renderer?.resize();
      update();
    }
    function render(now: number) {
      frame = 0;
      if (dirty) {
        dirty = false;
        const guide = innerHeight * (mobile.matches ? 0.93 : 0.64);
        const rects = items.map((el) => el.getBoundingClientRect());
        const index = Math.max(0, rects.filter((rect) => rect.top <= guide).length - 1);
        const rect = rects[index];
        // Finish before the card reaches its anchor, including on tall, wrapped cards.
        const fraction = (guide - rect.top) / Math.min(rect.height, innerHeight * 0.7);
        const position = index + Math.min(0.999, fraction);
        const next = timeline(position, motion.matches);
        const selected = position < 0 ? -1 : next.step;
        if (selected !== lastSelected) {
          lastSelected = selected;
          setActive(selected);
        }
        Object.assign(state, next);
      }
      if (!visible || !renderer || document.hidden) {
        last = 0;
        return;
      }
      const ambient = !motion.matches && state.vegetation > 0;
      const dt = last && ambient ? Math.min(0.1, (now - last) / 1000) : 0;
      last = ambient ? now : 0;
      state.wind += dt;
      state.water += dt;
      renderer.draw(state);
      if (ambient) schedule();
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    intersection.observe(sheet);
    const sizes = new ResizeObserver(resize);
    sizes.observe(sheet);
    sizes.observe(list);
    const theme = new MutationObserver(resize);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    function visibility() {
      last = 0;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else update();
    }
    function lost() {
      visible = false;
      intersection.disconnect();
      setFallback(true);
    }
    sheet.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', resize);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      sizes.disconnect();
      theme.disconnect();
      sheet.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', update);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', resize);
      renderer?.dispose();
    };
  }, []);
  const current = Math.max(0, active);
  return (
    <>
      <GardenSymbols />
      <section className={s.transition}>
        <h2>Now, let’s go into the garden.</h2>
        <p className={s.subtitle}>Take a pen and a sheet of paper. Start with me.</p>
        <p>You don’t need to be an artist. Every garden begins with a few simple lines.</p>
        <div className={ethos.label} aria-hidden={active >= 0}>
          Scroll to draw
          <ArrowDown aria-hidden size={19} />
        </div>
      </section>
      <section aria-label="Draw your garden in five steps" className={s.sequence}>
        <div className={s.sticky}>
          <div
            className={s.paper}
            role="img"
            aria-label={
              active < 0 ? 'Blank garden paper' : `Garden through step ${active + 1}, ${steps[active].label}`
            }
          >
            <canvas ref={canvas} style={{ visibility: fallback ? 'hidden' : 'visible' }} aria-hidden="true" />
            {fallback && <GardenStaticFallback stage={active + 1} />}
            {active >= 1 && <QuarterNames />}
            <span>0{current + 1} / 05</span>
          </div>
        </div>
        <div className={s.cards} ref={cards}>
          {steps.map(({ id, icon: Icon, heading, instruction, meaning }, i) => (
            <article
              key={id}
              id={id}
              tabIndex={-1}
              aria-current={i === active ? 'step' : undefined}
              className={s.card}
            >
              <div className={s.compact}>
                <GardenStaticFallback stage={i + 1} />
                {i >= 1 && <QuarterNames />}
              </div>
              <a className={ethos.label} href={'#' + id} aria-label={`Step ${i + 1}, ${heading}`}>
                <Icon strokeWidth={1.35} aria-hidden /> Step 0{i + 1}{' '}
                {i < active && (
                  <>
                    <Check size={16} aria-hidden />
                    Complete
                  </>
                )}
              </a>
              <h3>{heading}</h3>
              <p>{instruction}</p>
              {i === 1 && (
                <dl>
                  {quarters.map(([name, value]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className={s.meaning}>{meaning}</p>
            </article>
          ))}
        </div>
      </section>
      <GardenProgression active={current} />
    </>
  );
}
