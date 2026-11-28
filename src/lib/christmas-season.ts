/**
 * Winter-mode season rules (the theme's christmas mode, re-themed as 冬季飘雪).
 *
 * Winter mode is offered only during December in the visitor's local time. A visitor can still
 * switch it off; that choice is remembered for the current season only, so next December it starts
 * on again. `?winter=on|off|auto` forces the season for testing (persisted until `?winter=auto`).
 *
 * Keep in sync with the pre-paint script in src/layouts/BootScripts.astro, which inlines these rules.
 */

export const WINTER_STORAGE_KEYS = {
  enabled: 'christmas-enabled',
  ornamentHidden: 'christmas-ornament-hidden',
  seasonOverride: 'christmas-season-override',
} as const;

export const WINTER_QUERY_PARAM = 'winter';

export type SeasonOverride = 'on' | 'off' | null;

/** A forced season from a query value or stored override; anything else means automatic. */
export function parseSeasonOverride(value: string | null | undefined): SeasonOverride {
  if (value === 'on' || value === '1' || value === 'true') return 'on';
  if (value === 'off' || value === '0' || value === 'false') return 'off';
  return null;
}

/** December in the date's local time zone, unless forced. */
export function isWinterSeason(date: Date, override: SeasonOverride = null): boolean {
  if (override) return override === 'on';
  return date.getMonth() === 11;
}

/** Identifies the season a stored choice belongs to (the year of that December). */
export function seasonId(date: Date): string {
  return String(date.getFullYear());
}

export function encodeSeasonFlag(season: string, value: boolean): string {
  return `${season}:${value}`;
}

/** A stored on/off choice, or null when it is missing, malformed or from an earlier season. */
export function readSeasonFlag(stored: string | null | undefined, season: string): boolean | null {
  if (!stored) return null;
  const [storedSeason, value] = stored.split(':');
  if (storedSeason !== season) return null;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
}
