/**
 * Shared speech channel for the mascot, so greetings, pokes and easter eggs all use one bubble.
 * Voices are only played from user gestures (callers pass a voice id from click handlers).
 */

import { duckBgm } from '@store/bgm';
import { atom } from 'nanostores';
import type { VoiceId } from './mascot-lines';

export interface MascotSpeech {
  id: number;
  text: string;
}

export const $mascotSpeech = atom<MascotSpeech | null>(null);

let speechId = 0;
let voice: HTMLAudioElement | null = null;

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}${path}`;
}

function playVoice(id: VoiceId): void {
  if (typeof Audio === 'undefined') return;
  voice?.pause();
  const clip = new Audio(assetUrl(`voice/${id}.mp3`));
  voice = clip;
  clip.volume = 0.8;
  const release = () => {
    if (voice === clip) duckBgm(false);
  };
  clip.addEventListener('ended', release);
  clip.addEventListener('error', release);
  clip.addEventListener('pause', release);
  duckBgm(true);
  clip.play().catch(release);
}

export function mascotSay(text: string, voiceId?: VoiceId): void {
  speechId += 1;
  $mascotSpeech.set({ id: speechId, text });
  if (voiceId) playVoice(voiceId);
}

export function clearMascotSpeech(id: number): void {
  if ($mascotSpeech.get()?.id === id) $mascotSpeech.set(null);
}

type StorageKind = 'local' | 'session';

function storageOf(kind: StorageKind): Storage {
  return kind === 'local' ? window.localStorage : window.sessionStorage;
}

export function readStore(kind: StorageKind, key: string): string | null {
  try {
    return storageOf(kind).getItem(key);
  } catch {
    return null;
  }
}

export function writeStore(kind: StorageKind, key: string, value: string | null): void {
  try {
    const storage = storageOf(kind);
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode); the mascot then simply forgets.
  }
}
