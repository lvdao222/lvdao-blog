/**
 * BgmHint — a one-off speech bubble next to the floating music button, so visitors know there is music.
 *
 * Shown once per browser session (after a short delay) until the visitor opens the BGM panel for the
 * first time; after that it never shows again. Hovering pauses the auto-hide.
 */

import { animation } from '@constants/design-tokens';
import { Icon } from '@iconify/react';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $bgmPanelOpen } from '@store/bgm';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';

const SEEN_KEY = 'lvdao:bgm-hint-seen';
const SESSION_KEY = 'lvdao:bgm-hint-shown';
const SHOW_DELAY_MS = 1500;
const AUTO_HIDE_MS = 9000;

type StorageKind = 'localStorage' | 'sessionStorage';

function readFlag(kind: StorageKind, key: string): boolean {
  try {
    return window[kind].getItem(key) === '1';
  } catch {
    return true;
  }
}

function writeFlag(kind: StorageKind, key: string): void {
  try {
    window[kind].setItem(key, '1');
  } catch {
    // Storage unavailable (private mode): the hint simply shows again next time.
  }
}

export function useBgmHint(enabled: boolean) {
  const panelOpen = useStore($bgmPanelOpen);
  const [visible, setVisible] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!enabled || readFlag('localStorage', SEEN_KEY) || readFlag('sessionStorage', SESSION_KEY)) return;
    const timer = window.setTimeout(() => {
      setVisible(true);
      writeFlag('sessionStorage', SESSION_KEY);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [enabled]);

  useEffect(() => {
    if (!visible || hold) return;
    const timer = window.setTimeout(() => setVisible(false), AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [visible, hold]);

  useEffect(() => {
    if (!panelOpen) return;
    writeFlag('localStorage', SEEN_KEY);
    setVisible(false);
  }, [panelOpen]);

  return {
    visible: visible && enabled,
    setHold,
    dismiss: () => setVisible(false),
  };
}

interface BgmHintBubbleProps {
  visible: boolean;
  reduced: boolean;
  onOpen: () => void;
  onDismiss: () => void;
  onHold: (hold: boolean) => void;
}

/** Bubble anchored to the left of its (relative) parent, with a tail pointing at the button. */
export function BgmHintBubble({ visible, reduced, onOpen, onDismiss, onHold }: BgmHintBubbleProps) {
  return (
    <div className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2">
      <AnimatePresence>
        {visible && (
          <m.div
            role="status"
            className="pointer-events-auto relative origin-right"
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(12px, 0px, 0px) scale(0.9)' }}
            animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px) scale(1)' }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(8px, 0px, 0px) scale(0.95)' }}
            transition={reduced ? { duration: 0 } : animation.spring.pop}
            onPointerEnter={() => onHold(true)}
            onPointerLeave={() => onHold(false)}
          >
            <button
              type="button"
              onClick={onOpen}
              className="flex w-max max-w-[calc(100vw-6rem)] items-center gap-2.5 rounded-2xl bg-background/95 py-2 pr-8 pl-2 text-left text-foreground shadow-sakura-md ring-1 ring-primary/20 backdrop-blur-md transition-shadow duration-300 hover:ring-primary/40"
            >
              <img src="/img/chibi.webp" alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
              <span className="flex flex-col leading-tight">
                <span className="whitespace-nowrap font-bold text-sm">这里有猫羽雫的歌单喵～</span>
                <span className="mt-1 flex items-center gap-1 whitespace-nowrap text-primary text-xs">
                  <Icon icon="ri:music-2-fill" className={cn('size-3.5', !reduced && 'animate-bounce')} />
                  点我就能听，戴上耳机更好哦
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label="关闭提示"
              onClick={onDismiss}
              className="absolute top-1 right-1 size-6 flex-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <Icon icon="ri:close-line" className="size-3.5" />
            </button>
            <span
              aria-hidden="true"
              className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rotate-45 rounded-[2px] bg-background/95 ring-1 ring-primary/20 [clip-path:polygon(0_0,100%_0,100%_100%)]"
            />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
