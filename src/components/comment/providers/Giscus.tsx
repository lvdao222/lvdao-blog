import GiscusComponent from '@giscus/react';
import { useTranslation } from '@hooks/useTranslation';
import { useEffect, useState } from 'react';
import { commentConfig } from '@/constants/site-config';
import { getHtmlLang } from '@/i18n/utils';
import {
  classifyGiscusMessage,
  type GiscusMessageStatus,
  getGiscusDiscussionUrl,
  getGiscusOrigin,
  getGiscusTerm,
} from '@/lib/comment/giscus';
import type { GiscusConfig } from '@/lib/config/types';

type GiscusTheme = 'light' | 'dark';
type LoadStatus = GiscusMessageStatus | 'pending';

/** Mainland networks can hang on giscus.app; warn after this long. */
const SLOW_LOAD_TIMEOUT_MS = 10_000;

/**
 * giscus renders its iframe inside the `<giscus-widget>` shadow root, so a
 * document-level query never finds it (that silently broke theme switching).
 */
function getGiscusFrame(): HTMLIFrameElement | null {
  return document.querySelector('giscus-widget')?.shadowRoot?.querySelector('iframe') ?? null;
}

function sendMessage<T>(message: T, origin: string) {
  const iframe = getGiscusFrame();
  if (!iframe) return;
  iframe.contentWindow?.postMessage({ giscus: message }, origin);
}

function getTheme(): GiscusTheme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** Watches giscus iframe messages so a blocked `giscus.app` is detectable. */
function useLoadStatus(origin: string): LoadStatus {
  const [status, setStatus] = useState<LoadStatus>('pending');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStatus((current) => (current === 'pending' ? 'error' : current));
    }, SLOW_LOAD_TIMEOUT_MS);
    const onMessage = (event: MessageEvent) => {
      const next = classifyGiscusMessage(event, origin);
      if (next === 'ignore') return;
      window.clearTimeout(timer);
      setStatus(next);
    };

    window.addEventListener('message', onMessage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('message', onMessage);
    };
  }, [origin]);

  return status;
}

interface GiscusCommentsProps {
  config: GiscusConfig;
  theme: string;
  locale: string;
  origin: string;
  onRetry: () => void;
}

/** Remounted on retry so the status hook and iframe start from scratch. */
function GiscusComments({ config, theme, locale, origin, onRetry }: GiscusCommentsProps) {
  const { t } = useTranslation();
  const status = useLoadStatus(origin);
  const fallbackUrl = getGiscusDiscussionUrl(config.repo, getGiscusTerm(window.location.pathname));

  return (
    <div className="flex flex-col gap-3">
      {status === 'error' && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-muted/20 p-5 text-center text-sm">
          <p className="text-muted-foreground">{t('comment.slow')}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
            >
              {t('comment.github')}
            </a>
            <button type="button" className="rounded-md border border-border px-4 py-2 text-foreground" onClick={onRetry}>
              {t('comment.retryInline')}
            </button>
          </div>
        </div>
      )}
      <GiscusComponent
        host={config.host}
        repo={config.repo}
        repoId={config.repoId}
        category={config.category}
        categoryId={config.categoryId}
        mapping={config.mapping ?? 'pathname'}
        term={config.term}
        strict={config.strict}
        reactionsEnabled={config.reactionsEnabled}
        emitMetadata={config.emitMetadata}
        inputPosition={config.inputPosition ?? 'top'}
        theme={theme}
        lang={config.lang ?? getHtmlLang(locale)}
        loading={config.loading ?? 'lazy'}
      />
    </div>
  );
}

export default function Giscus() {
  const config = commentConfig.giscus;
  const { locale } = useTranslation();
  const [theme, setTheme] = useState<GiscusTheme>('light');
  const [mounted, setMounted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const origin = getGiscusOrigin(config?.host);

  useEffect(() => {
    setMounted(true);
    setTheme(getTheme());

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          const newTheme = getTheme();
          setTheme(newTheme);
          sendMessage({ setConfig: { theme: newTheme } }, origin);
        }
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, [origin]);

  if (!mounted || !config?.repo) return null;

  const [owner, repo] = config.repo.split('/');
  if (!owner || !repo) {
    console.error('[Giscus] Invalid repo format. Expected "owner/repo"');
    return null;
  }

  return (
    <GiscusComments
      key={attempt}
      config={config}
      theme={config.theme ?? theme}
      locale={locale}
      origin={origin}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  );
}
