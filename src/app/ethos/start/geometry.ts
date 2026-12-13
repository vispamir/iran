export type Point = [number, number];
type Layer =
  | 'boundary'
  | 'inner'
  | 'quarters'
  | 'pool'
  | 'channels'
  | 'trunks'
  | 'foliage'
  | 'shrubs'
  | 'flowers'
  | 'flow'
  | 'ripples';
export type Stroke = {
  layer: Layer;
  points: Point[];
  start: number;
  end: number;
  width: number;
  breeze?: { base: number; height: number; phase: number };
  ripple?: number;
  wave?: { baseline: number; frequency: number };
};
const strokes: Stroke[] = [];
// Sample a fixed pen drift at several scales. Keep joints anchored so that
// retracing a stroke on reverse scroll always meets the same corner.
function sketch(points: Point[], seed: number) {
  const result = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const dx = points[i][0] - x,
      dy = points[i][1] - y;
    const length = Math.hypot(dx, dy);
    const phase = seed * 7.13 + i * 2.31;
    const count = Math.ceil(length / 3);
    for (let n = 1; n < count; n++) {
      const t = n / count,
        d = t * length;
      const taper = Math.min(1, d / 12, (length - d) / 12);
      const drift =
        taper *
        (1.35 * Math.sin(d / 39 + phase) +
          0.58 * Math.sin(d / 11 + 2 * phase) +
          0.24 * Math.sin(d / 3.6 + phase) +
          0.15 * Math.sin(d * 2.57 + phase));
      result.push([x + dx * t - (dy / length) * drift, y + dy * t + (dx / length) * drift]);
    }
    result.push(points[i]);
  }
  return result;
}
function line(
  layer: Layer,
  start: number,
  end: number,
  points: Point[],
  width = 1.6,
  motion: Partial<Pick<Stroke, 'breeze' | 'ripple' | 'wave'>> = {},
) {
  if (!motion.wave && ['boundary', 'inner', 'quarters', 'pool', 'channels', 'trunks'].includes(layer)) {
    points = sketch(points, strokes.length);
  }
  strokes.push({ layer, start, end, points, width, ...motion });
}
function sample(n: number, point: (t: number) => Point) {
  return Array.from({ length: n + 1 }, (_, i) => point(i / n));
}
function oval(x: number, y: number, w: number, h: number, n = 20) {
  return sample(n, (t) => [x + w * Math.cos(2 * Math.PI * t), y + h * Math.sin(2 * Math.PI * t)]);
}
// Coordinates are relative to the pool center on a 600-unit sheet.
for (const d of [248, 237]) {
  const outer = d === 248;
  line(
    outer ? 'boundary' : 'inner',
    outer ? 0 : 0.76,
    outer ? 0.76 : 1,
    [
      [-d, -d],
      [d, -d],
      [d, d],
      [-d, d],
      [-d, -d],
    ],
    outer ? 2.4 : 1.4,
  );
}
for (const d of [60, 51]) {
  const k = d * (Math.SQRT2 - 1);
  line(
    'pool',
    d === 60 ? 2 : 2.46,
    d === 60 ? 2.46 : 2.86,
    [
      [-k, -d],
      [k, -d],
      [d, -k],
      [d, k],
      [k, d],
      [-k, d],
      [-d, k],
      [-d, -k],
      [-k, -d],
    ],
    d === 60 ? 2 : 1.4,
  );
}
for (const i of [-1, 0, 1]) {
  const length = i === 0 ? 66 : 52;
  const wave = { baseline: i * 13, frequency: (4 * Math.PI) / length };
  line(
    'pool',
    2.86,
    3,
    sample(48, (t) => [(t - 0.5) * length, wave.baseline + 4 * Math.sin(4 * Math.PI * t)]),
    2.1,
    { wave },
  );
  line('ripples', 4.15, 4.85, oval(0, 0, 12 * (i + 2), 12 * (i + 2), 64), 1.35, { ripple: (i + 1) / 3 });
}
for (const [x, y] of [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]) {
  const axis = (r: number, w: number): Point => [r * x - w * y, r * y + w * x];
  for (const sign of [-1, 1]) {
    line('quarters', 1, 2, [axis(237, 24 * sign), axis(60, 24 * sign)]);
    line('channels', 4, 4.85, [axis(60, 10 * sign), axis(237, 10 * sign)]);
    line('flow', 4.12, 5, [axis(60, 4 * sign), axis(237, 4 * sign)], 1.5);
  }
}
for (const [i, [x, base]] of [
  [-167, -87],
  [164, 219],
  [109, -93],
  [-107, 195],
].entries()) {
  const height = i < 2 ? 131 : 103;
  const start = 3 + i * 0.14;
  const breeze = { base, height, phase: i * 1.7 };
  const p = (offset: number, t: number): Point => [x + offset * height, base - height * t];
  line('trunks', start, start + 0.07, [p(0, 0), p(0, 0.19)], 2);
  const edge = (t: number, side: number) =>
    p(
      side *
        (0.125 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.58) * (1.25 - 0.85 * t) +
          0.004 * Math.sin(37 * t)),
      0.12 + 0.88 * t,
    );
  const outline = [...sample(42, (t) => edge(t, -1)), ...sample(42, (t) => edge(1 - t, 1))];
  line('foliage', start + 0.07, start + 0.29, outline, 2, { breeze });
  line('foliage', start + 0.28, start + 0.37, [p(0, 0.12), p(0, 0.85)], 1.3, { breeze });
  for (let j = 0; j < 9; j++) {
    const t = 0.19 + j * 0.072;
    line('foliage', start + 0.28, start + 0.37, [edge(t, -1), p(0, t), edge(t + 0.03, 1)], 1.05, { breeze });
  }
}
for (const [i, [x, y]] of [
  [-94, -151],
  [174, -105],
  [-174, 110],
  [88, 112],
].entries()) {
  const start = 3.55 + i * 0.06;
  line(
    'shrubs',
    start,
    start + 0.14,
    sample(64, (t) => {
      const a = t * Math.PI * 2,
        r = 15 + 2 * Math.cos(8 * a);
      return [x + r * Math.cos(a), y + r * Math.sin(a)];
    }),
  );
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * Math.PI) / 5;
    line(
      'shrubs',
      start + 0.12,
      start + 0.2,
      [
        [x, y],
        [x + 10 * Math.cos(a), y + 10 * Math.sin(a)],
      ],
      1.2,
    );
  }
}
for (const [x, base] of [
  [-89, -82],
  [171, -155],
  [-182, 188],
  [91, 189],
]) {
  const breeze = { base, height: 37, phase: x };
  line(
    'flowers',
    3.8,
    3.91,
    [
      [x, base],
      [x, base - 27],
    ],
    1.45,
    { breeze },
  );
  line(
    'flowers',
    3.87,
    3.97,
    [
      [x - 9, base - 17],
      [x, base - 9],
      [x + 9, base - 19],
    ],
    1.5,
    { breeze },
  );
  line(
    'flowers',
    3.91,
    4,
    sample(36, (t) => {
      const a = t * Math.PI * 2,
        r = 6 + 2 * Math.cos(5 * a);
      return [x + r * Math.cos(a), base - 29 + r * Math.sin(a)];
    }),
    1.6,
    { breeze },
  );
}
export const garden: readonly Stroke[] = strokes;
