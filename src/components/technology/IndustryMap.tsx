'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import boundaries from '@/data/technology/industrial-boundaries.json';
import { industries, industrialRegions } from '@/data/technology/industries';
import styles from './technology.module.css';

const CYCLE_MS = 5000;
const MARKER_RADIUS = 15;
const markerRadius = (regionId: string) => regionId === 'caspian' ? 10 : MARKER_RADIUS;
type Point = { x: number; y: number };
const boundariesByRegion = new Map(boundaries.map(boundary => [boundary.id, boundary]));
const regions = industrialRegions.map(region => {
  const boundary = boundariesByRegion.get(region.id);
  if (!boundary) throw new Error(`Missing industrial boundary for ${region.id}`);
  return { ...region, boundary };
});
const markerOffsets = Array.from({ length: 12 }, (_, index) => {
  const angle = index * Math.PI / 6;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});

function placeMarkers(paths: Map<string, SVGPathElement>, previous: Point[]) {
  const points: Point[] = [];
  for (const [index, region] of regions.entries()) {
    const path = paths.get(region.id);
    // The stored center has enough clearance for a small random offset even in narrow regions.
    let point: Point = {
      x: region.boundary.x + Math.random() - 0.5,
      y: region.boundary.y + Math.random() - 0.5,
    };
    if (path) {
      const box = path.getBBox();
      const margin = markerRadius(region.id) + 3;
      let bestClearance = -Infinity;
      for (let attempt = 0; attempt < 200; attempt++) {
        const x = box.x + Math.random() * box.width;
        const y = box.y + Math.random() * box.height;
        const last = previous[index];
        if (last && Math.hypot(x - last.x, y - last.y) < 12) continue;
        if (!path.isPointInFill(new DOMPoint(x, y))) continue;
        if (!markerOffsets.every(offset => path.isPointInFill(new DOMPoint(x + offset.x * margin, y + offset.y * margin)))) continue;
        const clearance = Math.min(...points.map(other => Math.hypot(x - other.x, y - other.y)));
        if (clearance <= bestClearance) continue;
        point = { x, y };
        bestClearance = clearance;
        if (clearance >= 90) break;
      }
    }
    points.push(point);
  }
  return points;
}

function splitLabel(label: string) {
  if (label.length <= 21) return [label];
  const words = label.split(' ');
  const middle = label.length / 2;
  const breakAt = words.slice(0, -1).reduce((best, _, index) => {
    const distance = (end: number) => Math.abs(words.slice(0, end).join(' ').length - middle);
    return distance(index + 1) < distance(best) ? index + 1 : best;
  }, 1);
  return [words.slice(0, breakAt).join(' '), words.slice(breakAt).join(' ')];
}

export function IndustryMap() {
  const paths = useRef(new Map<string, SVGPathElement>());
  const positions = useRef<Point[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [{ cycle, points }, setFrame] = useState<{ cycle: number; points: Point[] }>({ cycle: 0, points: [] });
  const [autoplay, setAutoplay] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const playing = autoplay ?? !reducedMotion;
  const selected = regions.find(region => region.id === selectedId);

  useEffect(() => {
    positions.current = placeMarkers(paths.current, []);
    setFrame({ cycle: 0, points: positions.current });
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const nextPoints = placeMarkers(paths.current, positions.current);
      positions.current = nextPoints;
      setFrame(current => ({ cycle: current.cycle + 1, points: nextPoints }));
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  function selectRegion(id: string) {
    setSelectedId(current => current === id ? null : id);
  }

  return (
    <section className={styles.layout} aria-label="Industrial regions">
      <div className={styles.mapPanel}>
        <div className={styles.toolbar}>
          <h2>Industry map</h2>
          <button type="button" onClick={() => setAutoplay(!playing)}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {playing ? 'Pause rotation' : 'Play rotation'}
          </button>
        </div>
        <svg className={styles.map} viewBox="0 0 680 610" role="group" aria-label="Interactive map of Iran’s ten industrial regions">
          {regions.map(region => (
            <path key={region.id} d={region.boundary.path} fillRule="evenodd"
              role="button" tabIndex={0} aria-label={region.name} aria-pressed={selectedId === region.id}
              ref={element => {
                if (element) paths.current.set(region.id, element);
                else paths.current.delete(region.id);
              }}
              data-muted={Boolean(selected && selected.id !== region.id)} className={styles.region}
              fill={region.color} onClick={() => selectRegion(region.id)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectRegion(region.id);
                }
              }}><title>{region.name}</title></path>
          ))}
          {regions.map((region, index) => {
            const { x, y } = points[index] ?? region.boundary;
            const industry = region.industries[(cycle + index) % region.industries.length];
            const [label, Icon] = industries[industry];
            const radius = markerRadius(region.id);
            const iconSize = radius * 1.13;
            return (
              <g key={region.id} transform={`translate(${x}, ${y})`}
                className={styles.marker} data-muted={Boolean(selected && selected.id !== region.id)}>
                <g key={cycle} className={playing ? styles.rotatingIcon : undefined}>
                  <title>{`${region.name}: ${label}`}</title>
                  <circle r={radius} />
                  <Icon x={-iconSize / 2} y={-iconSize / 2} size={iconSize} strokeWidth={1.8} />
                  <text className={styles.markerLabel} aria-hidden="true" textAnchor="middle" y={radius + 14}>
                    {splitLabel(label).map((line, lineIndex) => (
                      <tspan key={lineIndex} x={0} dy={lineIndex ? 12 : 0}>{line}</tspan>
                    ))}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
        <p className={styles.note}>
          Icons rotate through industries and appear at random points within each region. Regional boundaries are derived from{' '}
          <a href="https://github.com/ssepehrnoush/Iran-geojson-map-boundaries">Iran GeoJSON</a> and{' '}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> under the{' '}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>.
        </p>
      </div>
      <aside className={styles.sidebar} aria-label="Region directory">
        <h2>Regions</h2>
        <ul className={styles.regions}>
          {regions.map((region, index) => (
            <li key={region.id}>
              <button type="button" aria-label={region.name} aria-pressed={selectedId === region.id} onClick={() => selectRegion(region.id)}>
                <span className={styles.swatch} style={{ background: region.color }} />
                <span>{region.name}</span>
                <span className={styles.currentIndustry}>
                  {industries[region.industries[(cycle + index) % region.industries.length]][0]}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {selected && <section className={styles.directory} aria-label={`${selected.name} industries`}>
          <div className={styles.detailHeading}>
            <h2>{selected.name}</h2>
            <button type="button" onClick={() => setSelectedId(null)}>Show all</button>
          </div>
          <p>{selected.provinces.join(' · ')}</p>
          <ul className={styles.industryList}>
            {selected.industries.map(industry => {
              const [label, Icon] = industries[industry];
              return <li key={industry}><Icon size={16} aria-hidden="true" />{label}</li>;
            })}
          </ul>
        </section>}
      </aside>
    </section>
  );
}
