/**
 * Mascot — 戳一戳看板娘 (Q版猫羽雫) pinned to the bottom-left corner.
 *
 * - Click: random voiced line (never the same twice in a row). Long-press or × hides her;
 *   the paw tab at the edge brings her back (remembered in localStorage).
 * - Once per session, greets by the visitor's local hour (text only, after the BGM hint).
 * - Sways while the global BGM plays (off under reduced motion).
 */

import { useMotionLevel } from '@hooks/useMotionLevel';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $bgmNowPlaying } from '@store/bgm';
import { $isDrawerOpen } from '@store/modal';
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { $mascotSpeech, assetUrl, clearMascotSpeech, mascotSay, readStore, writeStore } from './mascot-bus';
import { setupMascotEggs } from './mascot-eggs';
import { greetingFor, POKE_LINES, pickIndex } from './mascot-lines';

const HIDDEN_KEY = 'koharu:mascot-hidden';
const GREETED_KEY = 'koharu:mascot-greeted';
const GREETING_DELAY_MS = 3500;
const LONG_PRESS_MS = 650;

function PawGlyph() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="mascot-paw-glyph">
      <g fill="currentColor">
        <ellipse cx="16" cy="21.5" rx="7" ry="6" />
        <ellipse cx="6.8" cy="13.5" rx="2.9" ry="3.7" />
        <ellipse cx="12.3" cy="7.6" rx="2.9" ry="3.7" />
        <ellipse cx="19.7" cy="7.6" rx="2.9" ry="3.7" />
        <ellipse cx="25.2" cy="13.5" rx="2.9" ry="3.7" />
      </g>
    </svg>
  );
}

export default function Mascot() {
  const reduced = useMotionLevel() === 'reduced';
  const speech = useStore($mascotSpeech);
  const { playing } = useStore($bgmNowPlaying);
  const drawerOpen = useStore($isDrawerOpen);
  const [hidden, setHidden] = useState(() => readStore('local', HIDDEN_KEY) === '1');
  const imageRef = useRef<HTMLImageElement>(null);
  const lastLine = useRef(-1);
  const pressTimer = useRef<number | undefined>(undefined);
  const longPressed = useRef(false);

  useEffect(() => {
    setupMascotEggs();
  }, []);

  useEffect(() => {
    if (readStore('session', GREETED_KEY)) return;
    const timer = window.setTimeout(() => {
      writeStore('session', GREETED_KEY, '1');
      if (readStore('local', HIDDEN_KEY) !== '1') mascotSay(greetingFor(new Date().getHours()));
    }, GREETING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!speech) return;
    const timer = window.setTimeout(() => clearMascotSpeech(speech.id), Math.min(6500, 2400 + speech.text.length * 110));
    return () => window.clearTimeout(timer);
  }, [speech]);

  useEffect(() => () => window.clearTimeout(pressTimer.current), []);

  const cancelPress = () => {
    window.clearTimeout(pressTimer.current);
    pressTimer.current = undefined;
  };

  const hide = () => {
    cancelPress();
    setHidden(true);
    writeStore('local', HIDDEN_KEY, '1');
    mascotSay('雫先躲起来啦，想我就点边上的小爪子喵～');
  };

  const show = () => {
    setHidden(false);
    writeStore('local', HIDDEN_KEY, null);
    mascotSay('喵～雫回来啦！');
  };

  const startPress = (event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    longPressed.current = false;
    cancelPress();
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      hide();
    }, LONG_PRESS_MS);
  };

  const poke = () => {
    cancelPress();
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    const index = pickIndex(POKE_LINES.length, lastLine.current);
    lastLine.current = index;
    const line = POKE_LINES[index];
    mascotSay(line.text, line.voice);
    if (!reduced) {
      imageRef.current?.animate([{ scale: '1' }, { scale: '1.08 0.92' }, { scale: '0.96 1.04' }, { scale: '1' }], {
        duration: 360,
        easing: 'ease-out',
      });
    }
  };

  return (
    <div className="mascot-root" data-drawer-open={drawerOpen || undefined}>
      <div className="mascot-bubble-slot" aria-live="polite">
        {speech && (
          <p key={speech.id} className="mascot-bubble">
            {speech.text}
          </p>
        )}
      </div>
      {hidden ? (
        <button type="button" className="mascot-paw-tab" onClick={show} aria-label="叫猫羽雫回来" title="叫雫回来～">
          <PawGlyph />
        </button>
      ) : (
        <div className="mascot-body">
          <div className={cn('mascot-dance', playing && !reduced && 'is-dancing')}>
            <button
              type="button"
              className="mascot-figure"
              onClick={poke}
              onPointerDown={startPress}
              onPointerUp={cancelPress}
              onPointerLeave={cancelPress}
              onPointerCancel={cancelPress}
              onContextMenu={(event) => event.preventDefault()}
              aria-label="戳一戳猫羽雫（长按可以让她先躲起来）"
              title="戳一戳雫～"
            >
              <img ref={imageRef} src={assetUrl('img/chibi.webp')} alt="" width={96} draggable={false} decoding="async" />
            </button>
          </div>
          <button type="button" className="mascot-close" onClick={hide} aria-label="让猫羽雫先躲起来" title="先躲起来">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
