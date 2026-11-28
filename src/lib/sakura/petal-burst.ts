/**
 * A small burst of Shizuku's sky-blue cat paw prints and water droplets where an interactive
 * element is pressed (lively motion level only).
 *
 * Each particle's flight is simulated up front (a toss, air drag, then a fall with a little sway and
 * spin) and baked into transform/opacity keyframes, so the compositor plays it even while a
 * navigation keeps the main thread busy. Paw prints drift down slowly; droplets drop faster and stay
 * roughly tip-up.
 *
 * The layer lives on <html> so it survives ClientRouter swaps. While particles are airborne it carries
 * its own view-transition-name, so a page transition shows it as a live group above both pages instead
 * of freezing it into the old snapshot; its animations hold still while the page itself is frozen,
 * then resume exactly where they stopped.
 */

import { readMotionLevel, subscribeMotionLevel } from '@lib/motion-level';
import { BURST_SEQUENCE, type BurstKind } from './burst-shapes';

const INTERACTIVE = 'a[href], button, [role="button"], summary, label[for]';
const EXCLUDED = 'input, textarea, select, [contenteditable="true"], [data-no-petals]';
const SAMPLE_MS = 1000 / 30;
const LAYER_NAME = 'petal-burst';

let layer: HTMLDivElement | null = null;
const flights = new Set<Animation>();

const random = (min: number, max: number) => min + Math.random() * (max - min);
const smoothstep = (t: number) => t * t * (3 - 2 * t);

interface FlightStyle {
  rotation: number;
  spin: number;
  terminal: number;
  sway: number;
  speed: number;
}

function flightStyle(kind: BurstKind): FlightStyle {
  if (kind === 'paw') {
    const direction = Math.random() < 0.5 ? -1 : 1;
    return {
      rotation: random(-35, 35),
      spin: random(50, 150) * direction,
      terminal: random(80, 110),
      sway: random(4, 9),
      speed: random(160, 300),
    };
  }
  return {
    rotation: random(-12, 12),
    spin: random(-30, 30),
    terminal: random(135, 175),
    sway: random(1.5, 4),
    speed: random(190, 340),
  };
}

function ensureLayer(): HTMLDivElement {
  if (layer?.isConnected) return layer;
  layer = document.createElement('div');
  layer.className = 'petal-burst-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.documentElement.append(layer);
  return layer;
}

/** One particle tossed from (x, y), sampled into keyframes. Positions are the particle's center in px. */
function simulateFlight(x: number, y: number, depth: number, kind: BurstKind): { keyframes: Keyframe[]; duration: number } {
  const style = flightStyle(kind);
  const angle = -Math.PI / 2 + random(-1.2, 1.2);
  const speed = style.speed * (0.75 + depth * 0.25);
  const drag = random(3.6, 4.6);
  const duration = random(1050, 1400);
  const sway = { frequency: random(4.5, 7.5), phase: random(0, Math.PI * 2) };

  let px = x + random(-3, 3);
  let py = y + random(-3, 3);
  let vx = Math.cos(angle) * speed;
  let vy = Math.sin(angle) * speed;
  const steps = Math.ceil(duration / SAMPLE_MS);
  const dt = duration / steps / 1000;
  const keyframes: Keyframe[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const progress = i / steps;
    const pop = 1 - (1 - Math.min(1, t / 0.16)) ** 3;
    const scale = (0.35 + 0.65 * pop) * (1 - 0.18 * progress) * (0.7 + depth * 0.3);
    const drift = Math.sin(sway.phase + sway.frequency * t) * style.sway * (1 - Math.exp(-3 * t));
    const angleDeg = style.rotation + (style.spin * (1 - Math.exp(-1.4 * t))) / 1.4;
    const opacity = progress < 0.45 ? 1 : 1 - smoothstep((progress - 0.45) / 0.55);
    keyframes.push({
      transform: `translate(${(px + drift).toFixed(1)}px, ${py.toFixed(1)}px) rotate(${angleDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
      opacity: opacity.toFixed(3),
    });

    // Exact step for linear air drag: velocity relaxes toward rest sideways and toward the terminal fall speed.
    const decay = Math.exp(-drag * dt);
    px += (vx * (1 - decay)) / drag;
    py += style.terminal * dt + ((vy - style.terminal) * (1 - decay)) / drag;
    vx *= decay;
    vy = style.terminal + (vy - style.terminal) * decay;
  }
  return { keyframes, duration };
}

function burstAt(x: number, y: number): void {
  const host = ensureLayer();
  host.style.viewTransitionName = LAYER_NAME;
  for (const shape of BURST_SEQUENCE) {
    const depth = random(0.35, 1);
    const size = shape.kind === 'paw' ? 9 + depth * 7 : 6 + depth * 5;
    const height = size * shape.aspect;
    const particle = document.createElement('span');
    particle.className = 'petal-burst';
    particle.style.setProperty('--petal-mask', shape.mask);
    particle.style.width = `${size}px`;
    particle.style.height = `${height}px`;
    particle.style.margin = `${-height / 2}px 0 0 ${-size / 2}px`;
    particle.style.background = shape.fills[Math.floor(Math.random() * shape.fills.length)];
    host.append(particle);

    const { keyframes, duration } = simulateFlight(x, y, depth, shape.kind);
    const flight = particle.animate(keyframes, { duration, delay: random(0, 45), fill: 'backwards' });
    flights.add(flight);
    flight.finished
      .catch(() => {})
      .finally(() => {
        particle.remove();
        flights.delete(flight);
        if (flights.size === 0) host.style.removeProperty('view-transition-name');
      });
  }
}

/** Freeze airborne particles while a view transition has the page frozen, and resume them once it plays. */
export function holdPetalBurst(transition: ViewTransition): void {
  if (flights.size === 0) return;
  for (const flight of flights) flight.pause();
  const resume = () => {
    for (const flight of flights) flight.play();
  };
  transition.ready.then(resume, resume);
}

export function setupPetalBurst(): void {
  const stopWhenDisabled = () => {
    if (!document.hidden && readMotionLevel() === 'lively') return;
    for (const flight of flights) flight.cancel();
    flights.clear();
    layer?.replaceChildren();
    layer?.style.removeProperty('view-transition-name');
  };
  subscribeMotionLevel(stopWhenDisabled);
  document.addEventListener('visibilitychange', stopWhenDisabled);
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      const target = event.target;
      if (!(target instanceof Element) || !target.closest(INTERACTIVE) || target.closest(EXCLUDED)) return;
      if (document.hidden || readMotionLevel() !== 'lively') return;
      burstAt(event.clientX, event.clientY);
    },
    { passive: true },
  );
  document.addEventListener('astro:before-swap', (event) => holdPetalBurst(event.viewTransition));
}
