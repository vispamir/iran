import { createRequire } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { industrialRegions, industries } from '../src/data/technology/industries';

const require = createRequire(import.meta.url);
require.extensions['.css'] = () => {};

test('industrial map SSR retains every SVG marker title and has deterministic initial markup', async () => {
  const { IndustryMap } = await import('../src/components/technology/IndustryMap');
  const html = renderToString(<IndustryMap />);
  assert.equal(html, renderToString(<IndustryMap />));
  assert.doesNotMatch(html, /<title><\/title>/);
  const escape = (text: string) => text.replaceAll('&', '&amp;');
  industrialRegions.forEach((region, index) => {
    const industry = region.industries[index % region.industries.length];
    const label = `${region.name}: ${industries[industry][0]}`;
    assert.ok(html.includes(`<title>${escape(label)}</title>`), `Missing SVG title: ${label}`);
  });
});
