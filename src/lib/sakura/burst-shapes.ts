/**
 * Particle shapes for the click burst: Shizuku's sky-blue cat paw prints and water droplets (雫).
 * Each shape is a CSS mask, so a particle is just a tinted span the compositor can move cheaply.
 */

export type BurstKind = 'paw' | 'drop';

export interface BurstShape {
  kind: BurstKind;
  /** CSS mask image for the particle. */
  mask: string;
  /** Height divided by width. */
  aspect: number;
  /** Backgrounds a particle picks from: blue/white tones that still read on white cards. */
  fills: readonly string[];
}

const svgMask = (viewBox: string, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${body}</svg>`)}")`;

/** A cat paw print in a 24×24 box, toes up: the main pad plus four toe beans. */
export const PAW_SVG_BODY = [
  `<path d='M12 11.6c-3.3 0-6.7 3.7-6.7 6.7 0 2.3 1.8 3.5 3.9 3.5 1.2 0 2-.6 2.8-.6s1.6.6 2.8.6c2.1 0 3.9-1.2 3.9-3.5 0-3-3.4-6.7-6.7-6.7Z'/>`,
  `<ellipse cx='4.4' cy='10.6' rx='2.2' ry='2.8' transform='rotate(-22 4.4 10.6)'/>`,
  `<ellipse cx='9' cy='5.6' rx='2.3' ry='3' transform='rotate(-6 9 5.6)'/>`,
  `<ellipse cx='15' cy='5.6' rx='2.3' ry='3' transform='rotate(6 15 5.6)'/>`,
  `<ellipse cx='19.6' cy='10.6' rx='2.2' ry='2.8' transform='rotate(22 19.6 10.6)'/>`,
].join('');

/** A water droplet in a 20×24 box, tip up. */
const DROP_SVG_BODY = `<path d='M10 .8C7.6 4.6 2.5 10.7 2.5 15.6a7.5 7.5 0 0 0 15 0C17.5 10.7 12.4 4.6 10 .8Z'/>`;

export const PAW_SHAPE: BurstShape = {
  kind: 'paw',
  mask: svgMask('0 0 24 24', PAW_SVG_BODY),
  aspect: 1,
  fills: [
    'linear-gradient(160deg, #7cc4f0, #3a9ee0)',
    'linear-gradient(160deg, #b5e2fa, #6cc6f2 70%)',
    'linear-gradient(160deg, #ffffff, #a9dcf7 75%)',
  ],
};

export const DROP_SHAPE: BurstShape = {
  kind: 'drop',
  mask: svgMask('0 0 20 24', DROP_SVG_BODY),
  aspect: 1.2,
  fills: [
    'radial-gradient(circle at 40% 70%, #ffffff 0 16%, #a6dbf8 46%, #3a9ee0)',
    'radial-gradient(circle at 40% 70%, #ffffff 0 20%, #c8eafc 52%, #6cc6f2)',
  ],
};

/** One burst: three paw prints mixed with four droplets. */
export const BURST_SEQUENCE: readonly BurstShape[] = [
  PAW_SHAPE,
  DROP_SHAPE,
  DROP_SHAPE,
  PAW_SHAPE,
  DROP_SHAPE,
  PAW_SHAPE,
  DROP_SHAPE,
];
