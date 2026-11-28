/**
 * Winter Mode (冬季飘雪) State Management
 *
 * The theme's christmas mode, re-themed blue-white. `christmas.enabled` in config only makes the
 * feature available; whether it runs is decided here from the visitor's local date:
 * - Jan–Nov: off, and every toggle (ornament, floating snowflake, settings switch) is hidden.
 * - December: on by default; the visitor may switch it off, remembered for this season only.
 * - `?winter=on|off|auto` forces the season for testing (see src/lib/christmas-season.ts).
 *
 * 两种关闭模式：
 * - 下拉装饰球关闭：只关闭特效，装饰球保留（方便再次开启）
 * - 浮动按钮关闭：彻底关闭，装饰球也隐藏
 *
 * The pre-paint script in src/layouts/BootScripts.astro applies the same rules before first paint
 * (html classes `christmas-season` and `christmas`), so the atoms start from those classes.
 */

import { christmasConfig } from '@constants/site-config';
import {
  encodeSeasonFlag,
  isWinterSeason,
  parseSeasonOverride,
  readSeasonFlag,
  seasonId,
  WINTER_QUERY_PARAM,
  WINTER_STORAGE_KEYS,
} from '@lib/christmas-season';
import { atom } from 'nanostores';

const hasDocument = typeof document !== 'undefined';
const readClass = (name: string, fallback: boolean) =>
  hasDocument ? document.documentElement.classList.contains(name) : fallback;

/** Whether winter mode is offered at all right now (config enabled and it is the winter season). */
export const christmasSeason = atom<boolean>(readClass('christmas-season', false));

/**
 * Winter effects enabled state (snowfall, palette, ice lights, beanie).
 * During the build it mirrors `christmas.enabled` so server-rendered stacking classes stay in place.
 */
export const christmasEnabled = atom<boolean>(readClass('christmas', christmasConfig.enabled));

/** When true the ornament toggle is hidden (hard close from the floating button, or out of season). */
export const ornamentHidden = atom<boolean>(false);

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable (private mode); the choice then lasts for this page only.
  }
}

function readOverride() {
  const param = new URLSearchParams(window.location.search).get(WINTER_QUERY_PARAM);
  return parseSeasonOverride(param ?? readStorage(WINTER_STORAGE_KEYS.seasonOverride));
}

function syncChristmasClasses(enabled: boolean): void {
  if (!hasDocument) return;
  document.documentElement.classList.toggle('christmas-season', christmasSeason.get());
  document.documentElement.classList.toggle('christmas', enabled);
}

function persist(enabled: boolean, hidden?: boolean): void {
  const season = seasonId(new Date());
  writeStorage(WINTER_STORAGE_KEYS.enabled, encodeSeasonFlag(season, enabled));
  if (hidden !== undefined) writeStorage(WINTER_STORAGE_KEYS.ornamentHidden, encodeSeasonFlag(season, hidden));
}

/**
 * Initialize winter state from the date and localStorage. Client-side only; safe to call repeatedly.
 * Defaults must match the BootScripts pre-paint script.
 */
export function initChristmasState(): void {
  if (typeof window === 'undefined') return;
  const now = new Date();
  const inSeason = christmasConfig.enabled && isWinterSeason(now, readOverride());
  christmasSeason.set(inSeason);

  if (!inSeason) {
    christmasEnabled.set(false);
    ornamentHidden.set(true);
    syncChristmasClasses(false);
    return;
  }

  const season = seasonId(now);
  christmasEnabled.set(readSeasonFlag(readStorage(WINTER_STORAGE_KEYS.enabled), season) !== false);
  ornamentHidden.set(readSeasonFlag(readStorage(WINTER_STORAGE_KEYS.ornamentHidden), season) === true);
  syncChristmasClasses(christmasEnabled.get());
}

/** Toggle winter effects on/off (no-op out of season). */
export function toggleChristmas(): void {
  if (!christmasSeason.get()) return;
  const next = !christmasEnabled.get();
  christmasEnabled.set(next);
  persist(next);
  syncChristmasClasses(next);
}

/** Enable winter effects and show the ornament again (no-op out of season). */
export function enableChristmas(): void {
  if (!christmasSeason.get()) return;
  christmasEnabled.set(true);
  ornamentHidden.set(false);
  persist(true, false);
  syncChristmasClasses(true);
}

/** Soft close: disable effects, keep the ornament for an easy re-enable. */
export function disableChristmas(): void {
  christmasEnabled.set(false);
  persist(false);
  syncChristmasClasses(false);
}

/** Hard close: disable effects AND hide the ornament for the rest of the season. */
export function disableChristmasCompletely(): void {
  christmasEnabled.set(false);
  ornamentHidden.set(true);
  persist(false, true);
  syncChristmasClasses(false);
}
