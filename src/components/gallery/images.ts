/**
 * Static manifest for the /gallery page.
 *
 * Files live in `public/img/gallery/` (full size, long edge ≤ 1600px) and
 * `public/img/gallery/thumb/` (≤ 640px). Dimensions were measured with ffprobe so the
 * grid can reserve space before any image loads.
 */

export interface GalleryImage {
  id: string;
  src: string;
  thumb: string;
  alt: string;
  width: number;
  height: number;
  thumbWidth: number;
  thumbHeight: number;
}

/** [fullWidth, fullHeight, thumbWidth, thumbHeight] for g01 … g17, in display order. */
const SIZES: ReadonlyArray<readonly [number, number, number, number]> = [
  [1200, 1600, 480, 640],
  [739, 1600, 296, 640],
  [954, 1600, 382, 640],
  [1200, 1600, 480, 640],
  [1229, 1600, 492, 640],
  [1500, 1478, 640, 631],
  [942, 1536, 393, 640],
  [1000, 1282, 499, 640],
  [1017, 1600, 407, 640],
  [900, 643, 640, 457],
  [1073, 1600, 429, 640],
  [763, 1600, 305, 640],
  [1132, 1600, 453, 640],
  [1417, 1335, 640, 603],
  [1400, 700, 640, 320],
  [711, 1033, 441, 640],
  [1018, 1600, 407, 640],
];

export const galleryImages: GalleryImage[] = SIZES.map(([width, height, thumbWidth, thumbHeight], index) => {
  const id = `g${String(index + 1).padStart(2, '0')}`;
  return {
    id,
    src: `/img/gallery/${id}.webp`,
    thumb: `/img/gallery/thumb/${id}.webp`,
    alt: `猫羽雫 #${index + 1}`,
    width,
    height,
    thumbWidth,
    thumbHeight,
  };
});
