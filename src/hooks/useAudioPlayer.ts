/**
 * React hook for HTML5 Audio playback.
 *
 * Creates a persistent Audio element internally and delegates
 * all playback logic to the shared useMediaPlayer hook.
 */

import type { MetingSong } from '@lib/meting';
import { useCallback, useEffect, useRef } from 'react';
import { $bgmDucked } from '../store/bgm';
import { getStoredVolume } from '../store/player';
import { useMediaPlayer } from './useMediaPlayer';

const DUCK_RATIO = 0.25;
const FADE_TICK_MS = 40;

function getTrackUrl(track: MetingSong): string {
  return track.url;
}

export function useAudioPlayer(tracks: MetingSong[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Create Audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = getStoredVolume();
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  // Fade down while the mascot speaks, then back to the listener's chosen volume.
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const unsubscribe = $bgmDucked.listen((ducked) => {
      const audio = audioRef.current;
      if (!audio) return;
      clearInterval(timer);
      const start = audio.volume;
      const target = getStoredVolume() * (ducked ? DUCK_RATIO : 1);
      const steps = ducked ? 6 : 12;
      let step = 0;
      timer = setInterval(() => {
        step += 1;
        const el = audioRef.current;
        if (!el) {
          clearInterval(timer);
          return;
        }
        el.volume = start + (target - start) * Math.min(1, step / steps);
        if (step >= steps) clearInterval(timer);
      }, FADE_TICK_MS);
    });
    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  const getElement = useCallback(() => audioRef.current, []);

  return useMediaPlayer({
    tracks,
    getUrl: getTrackUrl,
    getElement,
  });
}
