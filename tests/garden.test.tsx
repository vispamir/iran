import test from 'node:test';
import assert from 'node:assert/strict';
import { garden } from '../src/app/ethos/start/geometry';
import { timeline } from '../src/app/ethos/start/timeline';

test('garden stages accumulate and reverse from scroll position alone', () => {
  const keys = ['boundary', 'quarters', 'pool', 'vegetation', 'channels'] as const;
  for (const stage of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
    const state = timeline(stage + 0.3, false);
    assert.equal(state.step, stage);
    keys.forEach((key, i) =>
      assert.ok(Math.abs(state[key] - (i < stage ? 1 : i > stage ? 0 : 0.5)) < 0.0001),
    );
    assert.equal(timeline(stage + 0.01, true).progress, (stage + 1) / 5);
  }
  assert.equal(timeline(-1, true).progress, 0);
  assert.equal(timeline(6, false).progress, 1);
});

test('the garden stays empty of plants and water until their drawing stages', () => {
  const layers = [
    ['boundary', 'inner'],
    ['quarters'],
    ['pool'],
    ['trunks', 'foliage', 'shrubs', 'flowers'],
    ['channels', 'flow', 'ripples'],
  ];
  layers.forEach((names, i) => {
    const strokes = garden.filter((stroke) => Math.floor(stroke.start) === i);
    assert.deepEqual(new Set(strokes.map((stroke) => stroke.layer)), new Set(names));
    assert.ok(strokes.every(({ start, end }) => end > start && end <= i + 1));
  });
  for (const { points } of garden.filter((stroke) => stroke.layer === 'flow')) {
    assert.equal(Math.max(...points[0].map(Math.abs)), 60);
    assert.equal(Math.max(...points[1].map(Math.abs)), 237);
  }
});

test('three undulating water strokes stay inside the pool even at peak displacement', () => {
  const waves = garden.filter((stroke) => stroke.wave);
  assert.equal(waves.length, 3);
  for (const { points, layer } of waves) {
    assert.equal(layer, 'pool');
    const heights = points.map(([, y]) => y);
    assert.ok(Math.max(...heights) - Math.min(...heights) > 5);
    assert.ok(points.every(([x, y]) => Math.hypot(x, Math.abs(y) + 2) < 51));
  }
});

test('pen drift varies each edge but preserves the four boundary corners', () => {
  for (const [layer, radius] of [
    ['boundary', 248],
    ['inner', 237],
  ] as const) {
    const points = garden.find((stroke) => stroke.layer === layer)!.points;
    assert.deepEqual(points[0], points.at(-1));
    for (const x of [-radius, radius]) {
      for (const y of [-radius, radius]) {
        assert.ok(points.some(([u, v]) => x === u && y === v));
      }
    }
    const deviations = points.map(([x, y]) => Math.abs(Math.max(Math.abs(x), Math.abs(y)) - radius));
    assert.ok(Math.max(...deviations) > 1);
    assert.ok(Math.max(...deviations) < 2.5);
  }
});
