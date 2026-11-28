import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeSeasonFlag, isWinterSeason, parseSeasonOverride, readSeasonFlag, seasonId } from './christmas-season';

test('winter season is December in local time unless forced', () => {
  assert.equal(isWinterSeason(new Date(2026, 11, 1)), true);
  assert.equal(isWinterSeason(new Date(2026, 11, 31, 23, 59)), true);
  assert.equal(isWinterSeason(new Date(2027, 0, 1)), false);
  assert.equal(isWinterSeason(new Date(2026, 10, 30, 23, 59)), false);
  assert.equal(isWinterSeason(new Date(2026, 5, 1), 'on'), true);
  assert.equal(isWinterSeason(new Date(2026, 11, 5), 'off'), false);
});

test('season overrides accept on/off aliases and fall back to automatic', () => {
  for (const value of ['on', '1', 'true']) assert.equal(parseSeasonOverride(value), 'on');
  for (const value of ['off', '0', 'false']) assert.equal(parseSeasonOverride(value), 'off');
  for (const value of ['auto', '', null, undefined]) assert.equal(parseSeasonOverride(value), null);
});

test('stored choices only apply to the season they were made in', () => {
  const season = seasonId(new Date(2026, 11, 3));
  assert.equal(season, '2026');
  assert.equal(readSeasonFlag(encodeSeasonFlag(season, false), season), false);
  assert.equal(readSeasonFlag(encodeSeasonFlag(season, true), season), true);
  assert.equal(readSeasonFlag(encodeSeasonFlag('2025', false), season), null);
  assert.equal(readSeasonFlag('false', season), null);
  assert.equal(readSeasonFlag(null, season), null);
});
