/**
 * Update-history aggregation.
 * Pure builders turn blog metadata and site changelog entries into one sorted event stream.
 */

import { formatInTimeZone } from 'date-fns-tz';

export type HistoryKind = 'post' | 'update' | 'site';

export interface HistoryRevision {
  date: Date;
  note: string;
}

export interface HistoryPostSource {
  slug: string;
  title: string;
  description?: string;
  date: Date;
  updated?: Date;
  history?: HistoryRevision[];
}

export interface SiteHistorySource {
  date: Date;
  title: string;
  note: string;
}

export interface HistoryEvent {
  id: string;
  date: Date;
  kind: HistoryKind;
  title: string;
  note: string;
  href?: string;
}

export interface HistoryYearGroup {
  year: number;
  events: HistoryEvent[];
}

export interface HistoryCounts {
  all: number;
  post: number;
  update: number;
  site: number;
}

export function collectPostHistoryEvents(
  posts: readonly HistoryPostSource[],
  hrefFor: (slug: string) => string,
  fallbackNote: string,
): HistoryEvent[] {
  const events: HistoryEvent[] = [];

  for (const post of posts) {
    const href = hrefFor(post.slug);
    events.push({
      id: `post:${post.slug}:published`,
      date: post.date,
      kind: 'post',
      title: post.title,
      note: post.description || fallbackNote,
      href,
    });

    const revisions = post.history?.length
      ? post.history
      : post.updated && post.updated.getTime() !== post.date.getTime()
        ? [{ date: post.updated, note: fallbackNote }]
        : [];

    revisions.forEach((revision, index) => {
      events.push({
        id: `post:${post.slug}:revision:${index}:${revision.date.getTime()}`,
        date: revision.date,
        kind: 'update',
        title: post.title,
        note: revision.note,
        href,
      });
    });
  }

  return events;
}

export function collectSiteHistoryEvents(entries: readonly SiteHistorySource[]): HistoryEvent[] {
  return entries.map((entry, index) => ({
    id: `site:${index}:${entry.date.getTime()}`,
    date: entry.date,
    kind: 'site',
    title: entry.title,
    note: entry.note,
  }));
}

export function sortHistoryEvents(events: readonly HistoryEvent[]): HistoryEvent[] {
  return [...events].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function groupHistoryByYear(events: readonly HistoryEvent[], timeZone: string): HistoryYearGroup[] {
  const groups = new Map<number, HistoryEvent[]>();
  for (const event of sortHistoryEvents(events)) {
    const year = Number(formatInTimeZone(event.date, timeZone, 'yyyy'));
    const list = groups.get(year);
    if (list) list.push(event);
    else groups.set(year, [event]);
  }

  return [...groups.entries()].sort(([a], [b]) => b - a).map(([year, grouped]) => ({ year, events: grouped }));
}

export function countHistoryEvents(events: readonly HistoryEvent[]): HistoryCounts {
  const counts: HistoryCounts = { all: events.length, post: 0, update: 0, site: 0 };
  for (const event of events) counts[event.kind]++;
  return counts;
}
