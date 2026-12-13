/**
 * Cloudflare Pages Function: the `/go` gate.
 *
 * Real Telegram links never ship in the static build. The page embeds the
 * public Turnstile site key, then exchanges the token at `POST /go/verify` for
 * the link, which lives in Pages environment variables.
 *
 * `public/_routes.json` limits the Worker to the two JSON endpoints, so the
 * `/go` and `/go/mail` pages themselves stay plain static assets.
 */

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  GO_TG_CHANNEL?: string;
  GO_TG_GROUP?: string;
  GO_TG_ME?: string;
  GO_MAIL?: string;
}

type PagesContext = {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
};

const TARGET_ENV = {
  channel: 'GO_TG_CHANNEL',
  group: 'GO_TG_GROUP',
  me: 'GO_TG_ME',
} as const;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const ALLOWED_HOSTS = new Set(['t.me', 'telegram.me', 'telegram.dog']);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

/** Only ever hand out Telegram links, so a leaked env var cannot become an open redirect. */
function isAllowedTarget(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

function readTargets(env: Env): Record<string, string> {
  const targets: Record<string, string> = {};
  for (const [key, envName] of Object.entries(TARGET_ENV)) {
    const value = env[envName as keyof Env];
    if (typeof value === 'string' && isAllowedTarget(value.trim())) {
      targets[key] = value.trim();
    }
  }
  return targets;
}

async function verifyTurnstile(secret: string, token: string, remoteip: string | null): Promise<boolean> {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (remoteip) form.append('remoteip', remoteip);

  // A hung siteverify must not hang the request forever; treat it as a failure.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(SITEVERIFY_URL, { method: 'POST', body: form, signal: controller.signal });
    if (!response.ok) return false;

    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function handleVerify(context: PagesContext): Promise<Response> {
  const secret = context.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return json({ error: 'unconfigured' }, 503);

  let payload: { token?: unknown; target?: unknown };
  try {
    payload = (await context.request.json()) as typeof payload;
  } catch {
    return json({ error: 'bad-request' }, 400);
  }

  const token = typeof payload.token === 'string' ? payload.token.trim() : '';
  const target = typeof payload.target === 'string' ? payload.target : '';
  if (!token) return json({ error: 'captcha' }, 400);

  const targets = readTargets(context.env);
  if (!Object.hasOwn(targets, target)) return json({ error: 'unknown-target' }, 404);

  const remoteip = context.request.headers.get('cf-connecting-ip');
  const ok = await verifyTurnstile(secret, token, remoteip);
  if (!ok) return json({ error: 'captcha' }, 403);

  return json({ url: targets[target], urls: targets });
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const { pathname } = new URL(context.request.url);

  if (pathname === '/go/verify') {
    if (context.request.method !== 'POST') return json({ error: 'method' }, 405);
    return handleVerify(context);
  }

  if (pathname === '/go/mail.json') {
    const email = context.env.GO_MAIL?.trim() ?? '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'unconfigured' }, 503);
    return json({ email });
  }

  return context.next();
};
