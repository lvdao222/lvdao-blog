import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectPostHistoryEvents, collectSiteHistoryEvents, countHistoryEvents, groupHistoryByYear } from './history';

const date = (value: string) => new Date(value);

test('collects publish events plus explicit revisions, falling back to updated when history is absent', () => {
  const events = collectPostHistoryEvents(
    [
      {
        slug: 'alpha',
        title: 'Alpha',
        description: 'First post',
        date: date('2026-12-01T12:00:00Z'),
        updated: date('2026-12-03T12:00:00Z'),
        history: [
          { date: date('2026-12-03T12:00:00Z'), note: 'Second revision' },
          { date: date('2026-12-02T12:00:00Z'), note: 'First revision' },
        ],
      },
      {
        slug: 'beta',
        title: 'Beta',
        date: date('2026-12-04T12:00:00Z'),
        updated: date('2026-12-05T12:00:00Z'),
      },
      {
        slug: 'gamma',
        title: 'Gamma',
        date: date('2026-12-06T12:00:00Z'),
        updated: date('2026-12-06T12:00:00Z'),
      },
    ],
    (slug) => `/post/${slug}`,
    'Updated',
  );

  assert.deepEqual(
    events.map(({ kind, title, note, href }) => [kind, title, note, href]),
    [
      ['post', 'Alpha', 'First post', '/post/alpha'],
      ['update', 'Alpha', 'Second revision', '/post/alpha'],
      ['update', 'Alpha', 'First revision', '/post/alpha'],
      ['post', 'Beta', 'Updated', '/post/beta'],
      ['update', 'Beta', 'Updated', '/post/beta'],
      ['post', 'Gamma', 'Updated', '/post/gamma'],
    ],
  );
});

test('merges site events, sorts newest first and groups years in the site timezone', () => {
  const posts = collectPostHistoryEvents(
    [
      {
        slug: 'year-end',
        title: 'Year end',
        date: date('2026-12-31T16:30:00Z'),
      },
      {
        slug: 'mid-year',
        title: 'Mid year',
        date: date('2026-06-01T12:00:00Z'),
      },
    ],
    (slug) => `/post/${slug}`,
    'Updated',
  );
  const site = collectSiteHistoryEvents([{ date: date('2026-12-20T00:00:00Z'), title: 'Site change', note: 'Changed things' }]);
  const events = [...posts, ...site];

  assert.deepEqual(countHistoryEvents(events), { all: 3, post: 2, update: 0, site: 1 });
  assert.deepEqual(
    groupHistoryByYear(events, 'Asia/Shanghai').map(({ year, events: items }) => [year, items.map(({ title }) => title)]),
    [
      [2027, ['Year end']],
      [2026, ['Site change', 'Mid year']],
    ],
  );
  assert.deepEqual(groupHistoryByYear([], 'Asia/Shanghai'), []);
});
