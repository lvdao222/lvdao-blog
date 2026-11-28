import { atom } from 'nanostores';

/**
 * BGM panel uses a separate store (not $activeModal) because music playback
 * should persist when other modals open — hiding the panel UI while keeping
 * audio playing is intentional.
 */
export const $bgmPanelOpen = atom(false);

if (typeof window !== 'undefined') {
  const notifyPanel = () => {
    if ($bgmPanelOpen.get()) window.dispatchEvent(new Event('koharu:bgm-open'));
  };
  $bgmPanelOpen.listen(notifyPanel);
  window.addEventListener('koharu:bgm-ready', notifyPanel);
}

export function toggleBgmPanel() {
  $bgmPanelOpen.set(!$bgmPanelOpen.get());
}

export function closeBgmPanel() {
  $bgmPanelOpen.set(false);
}

/** What the global BGM player is on right now; read by the sidebar "雫正在听" line and the mascot. */
export interface BgmNowPlaying {
  name: string;
  artist: string;
  playing: boolean;
}

export const $bgmNowPlaying = atom<BgmNowPlaying>({ name: '', artist: '', playing: false });

export function setBgmNowPlaying(next: BgmNowPlaying) {
  const prev = $bgmNowPlaying.get();
  if (prev.name === next.name && prev.artist === next.artist && prev.playing === next.playing) return;
  $bgmNowPlaying.set(next);
}

/** True while the mascot is speaking; audio players fade down so her voice stays audible. */
export const $bgmDucked = atom(false);

export function duckBgm(on: boolean) {
  if ($bgmDucked.get() !== on) $bgmDucked.set(on);
}
