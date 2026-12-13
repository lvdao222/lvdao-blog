/**
 * Giscus runtime helpers.
 *
 * Giscus renders a cross-origin iframe, so failures are silent: a blocked
 * `giscus.app` (common on mainland networks) leaves an empty frame with no
 * error. These pure helpers let the widget classify iframe messages and build
 * a GitHub Discussions fallback link.
 */

export const GISCUS_DEFAULT_HOST = 'https://giscus.app';

/** Mirrors giscus' own `mapping: pathname` term derivation. */
export function getGiscusTerm(pathname: string): string {
  return pathname.length < 2 ? 'index' : pathname.substring(1).replace(/\.\w+$/, '');
}

/** Fallback link: search this page's term in the repo's Discussions. */
export function getGiscusDiscussionUrl(repo: string, term: string): string {
  const base = `https://github.com/${repo}/discussions`;
  return term ? `${base}?discussions_q=${encodeURIComponent(term)}` : base;
}

export function getGiscusOrigin(host: string | undefined): string {
  try {
    return new URL(host ?? GISCUS_DEFAULT_HOST).origin;
  } catch {
    return GISCUS_DEFAULT_HOST;
  }
}

export type GiscusMessageStatus = 'ready' | 'error' | 'ignore';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Classify a window `message` event coming from the giscus iframe.
 *
 * `Discussion not found` is normal for pages without comments yet (giscus
 * creates one on first submit), so it must not count as a failure.
 */
export function classifyGiscusMessage(event: { origin: string; data: unknown }, expectedOrigin: string): GiscusMessageStatus {
  if (event.origin !== expectedOrigin || !isRecord(event.data)) return 'ignore';

  const payload = event.data.giscus;
  if (!isRecord(payload)) return 'ignore';

  if (typeof payload.error === 'string' && payload.error) {
    return payload.error.includes('Discussion not found') ? 'ignore' : 'error';
  }

  return typeof payload.resizeHeight === 'number' ? 'ready' : 'ignore';
}
