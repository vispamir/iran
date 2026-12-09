import test from 'node:test';
import assert from 'node:assert/strict';
import { getAnalyticsContent } from '../src/lib/analytics-content';

test('taxonomy page views distinguish the same topic in different categories', () => {
  const geography = getAnalyticsContent('/explore/geography/physical-geography/lut-desert/');
  const travel = getAnalyticsContent('/explore/travel/nature-travel/lut-desert/');
  assert.equal(geography.content_category, 'geography');
  assert.equal(geography.content_subcategory, 'physical-geography');
  assert.equal(geography.content_topic, 'lut-desert');
  assert.equal(geography.content_depth, 3);
  assert.equal(travel.content_category, 'travel');
  assert.notEqual(geography.content_id, travel.content_id);
});

test('home, directory, guides and invalid routes have explicit classifications', () => {
  assert.equal(getAnalyticsContent('/').content_type, 'home');
  assert.equal(getAnalyticsContent('/explore/').content_type, 'directory');
  assert.equal(getAnalyticsContent('/explore/history/').content_depth, 1);
  assert.equal(getAnalyticsContent('/technology/research/').content_subcategory, 'research');
  assert.equal(getAnalyticsContent('/explore/history/invalid/').content_type, 'other');
  assert.equal(getAnalyticsContent('/missing/').content_group, 'Other');
});
