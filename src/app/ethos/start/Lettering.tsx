import { quarters } from './steps';
import s from './garden.module.css';

// Centerline paths follow the pen, including the separate crossbars and dots.
// Each letter starts on the same baseline, before the forward slant is applied.
const letters: Record<string, [number, ...string[]]> = {
  S: [18, 'M15 -17C19 -26 0 -22 2 -15C3 -10 17 -9 15 -4C13 2 1 2 0 -3Q0 -5 3 -6'],
  O: [20, 'M11 -20C2 -22 -4 -1 6 0C16 2 22 -22 12 -21Q7 -20 6 -14'],
  F: [16, 'M5 -19Q5 -7 3 0', 'M0 -19Q9 -22 17 -21', 'M0 -9L13 -11'],
  e: [12, 'M0 -5C13 -8 9 -18 3 -11C-3 -3 1 5 12 -4'],
  l: [8, 'M0 -5C10 -20 5 -27 2 -19C-1 -10 -1 6 8 -4'],
  f: [10, 'M10 -19C8 -25 3 -21 3 -14L4 3C4 13 -4 10 3 1L10 -5', 'M0 -11L10 -12'],
  t: [9, 'M4 -19C4 -15 -3 8 9 -4', 'M-1 -11L9 -12'],
  h: [13, 'M3 -21Q1 -8 0 0C3 -10 11 -19 9 -6Q8 4 13 -3'],
  r: [10, 'M0 -11L0 0Q4 -15 9 -11'],
  s: [11, 'M9 -10C10 -16 -3 -11 3 -7C16 -1 1 3 0 -2'],
  o: [13, 'M7 -12C0 -14 -3 1 4 0C10 0 13 -14 6 -11Q8 -6 13 -8'],
  c: [11, 'M9 -9C10 -16 1 -12 1 -4Q1 4 11 -3'],
  i: [7, 'M2 -11Q-1 5 7 -4', 'M3 -17L3.4 -18'],
  y: [13, 'M1 -11C-1 4 6 1 10 -12C10 14 -1 13 0 8Q1 4 13 -3'],
  u: [14, 'M2 -11C-2 3 5 4 10 -12Q8 5 14 -3'],
};

function word(name: string) {
  let x = 0;
  const paths = name.split('').flatMap((letter, i) => {
    const [advance, ...strokes] = letters[letter];
    const left = x;
    x += advance;
    return strokes.map((d) => ({ d, left, baseline: Math.sin(i * 2) * 0.65 }));
  });
  return { paths, width: x };
}

const names = quarters.map(([name]) => ({ name, ...word(name) }));

export function QuarterNames() {
  return (
    <svg aria-hidden="true" viewBox="-300 -300 600 600" className={s.quarterNames}>
      {names.map(({ name, paths, width }, i) => (
        <g
          key={name}
          aria-label={name}
          transform={`translate(${i % 2 ? 142 : -142} ${i < 2 ? -45 : 66}) rotate(${[-3, 1, -2, -1][i]}) scale(1.15) skewX(-13) translate(${-width / 2 - 2} 0)`}
        >
          {paths.map(({ d, left, baseline }, j) => (
            <path
              key={j}
              d={d}
              transform={`translate(${left} ${baseline})`}
              pathLength="1"
              style={{ animationDelay: `${i * 820 + j * 102}ms` }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
