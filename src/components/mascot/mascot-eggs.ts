/**
 * Document-level easter eggs (installed once, survive view transitions):
 * - 10 clicks on the sidebar avatar within 3s → paw-print rain + "别戳啦！"
 * - typing n-y-a outside editable fields → toggles the cat-paw cursor for this session
 */

import { isMotionDisabled } from '@lib/motion-level';
import { mascotSay, readStore, writeStore } from './mascot-bus';

const COMBO_CLICKS = 10;
const COMBO_WINDOW_MS = 3000;
const RAIN_COUNT = 40;
const RAIN_COLORS = ['#3a9ee0', '#6cc6f2', '#7cc4f0'];
const CURSOR_CLASS = 'mascot-paw-cursor';
const CURSOR_KEY = 'koharu:mascot-paw-cursor';
const PAW_SVG =
  '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="currentColor"><ellipse cx="16" cy="21.5" rx="7" ry="6"/><ellipse cx="6.8" cy="13.5" rx="2.9" ry="3.7"/><ellipse cx="12.3" cy="7.6" rx="2.9" ry="3.7"/><ellipse cx="19.7" cy="7.6" rx="2.9" ry="3.7"/><ellipse cx="25.2" cy="13.5" rx="2.9" ry="3.7"/></g></svg>';

let installed = false;
let raining = false;

function rainPaws(): void {
  if (raining) return;
  raining = true;
  const layer = document.createElement('div');
  layer.className = 'mascot-paw-rain';
  layer.setAttribute('aria-hidden', 'true');
  let longest = 0;
  for (let index = 0; index < RAIN_COUNT; index++) {
    const paw = document.createElement('span');
    const duration = 1.8 + Math.random() * 1.2;
    const delay = Math.random() * 0.9;
    longest = Math.max(longest, duration + delay);
    paw.style.cssText = [
      `--x:${(Math.random() * 100).toFixed(2)}vw`,
      `--size:${(14 + Math.random() * 18).toFixed(1)}px`,
      `--dx:${((Math.random() - 0.5) * 80).toFixed(0)}px`,
      `--r0:${(Math.random() * 60 - 30).toFixed(0)}deg`,
      `--r1:${(Math.random() * 240 - 120).toFixed(0)}deg`,
      `--dur:${duration.toFixed(2)}s`,
      `--delay:${delay.toFixed(2)}s`,
      `color:${RAIN_COLORS[index % RAIN_COLORS.length]}`,
    ].join(';');
    paw.innerHTML = PAW_SVG;
    layer.append(paw);
  }
  document.body.append(layer);
  window.setTimeout(
    () => {
      layer.remove();
      raining = false;
    },
    (longest + 0.3) * 1000,
  );
}

function setupAvatarCombo(): void {
  let clicks: number[] = [];
  document.addEventListener('click', (event) => {
    if (!(event.target as Element | null)?.closest?.('.home-avatar')) return;
    const now = performance.now();
    clicks = [...clicks.filter((time) => now - time < COMBO_WINDOW_MS), now];
    if (clicks.length < COMBO_CLICKS) return;
    clicks = [];
    mascotSay('别戳啦！', 'excited_07');
    if (!isMotionDisabled()) rainPaws();
  });
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !== null;
}

function applyPawCursor(): void {
  document.documentElement.classList.toggle(CURSOR_CLASS, readStore('session', CURSOR_KEY) === '1');
}

function setupNyaCursor(): void {
  applyPawCursor();
  // The router copies <html> attributes from the incoming page, which drops our class.
  document.addEventListener('astro:after-swap', applyPawCursor);
  let typed = '';
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.key.length !== 1 || isEditableTarget(event.target)) return;
    typed = (typed + event.key.toLowerCase()).slice(-3);
    if (typed !== 'nya') return;
    typed = '';
    const enabled = readStore('session', CURSOR_KEY) !== '1';
    writeStore('session', CURSOR_KEY, enabled ? '1' : null);
    applyPawCursor();
    mascotSay(enabled ? '喵！猫爪模式启动～' : '猫爪模式关闭喵');
  });
}

export function setupMascotEggs(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  setupAvatarCombo();
  setupNyaCursor();
}
