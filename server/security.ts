import net from 'node:net';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Small in-memory fixed-window rate limiter for public endpoints.
 * Suitable for a single-instance deployment; swap for a shared store if the
 * API ever runs on more than one instance.
 */
export function createRateLimiter(options: { windowMs: number; max: number }): {
  check: (key: string) => { allowed: boolean; retryAfterSeconds?: number };
} {
  const hits = new Map<string, RateLimitEntry>();
  let lastPrune = Date.now();

  function prune(now: number) {
    if (now - lastPrune < options.windowMs) return;
    lastPrune = now;
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }

  return {
    check(key: string) {
      const now = Date.now();
      prune(now);

      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + options.windowMs });
        return { allowed: true };
      }

      if (entry.count >= options.max) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        };
      }

      entry.count += 1;
      return { allowed: true };
    },
  };
}

/**
 * Escapes HTML special characters so untrusted user inputs cannot inject HTML into emails.
 */
export function escapeHtml(input: unknown): string {
  const str = String(input ?? '');
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isPrivateOrLocalIp(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::1' || normalized === '0:0:0:0:0:0:0:1' || normalized === '::') {
    return true;
  }
  if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrLocalIp(normalized.slice(7));
  }

  const parts = normalized.split('.').map((part) => Number.parseInt(part, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }

  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

/**
 * Validates external webhook URLs (such as Privyr webhooks) to prevent SSRF attacks.
 */
export function validateSafeWebhookUrl(rawUrl: string): { ok: true; url: URL } | { ok: false; reason: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, reason: 'Webhook URL is empty.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'Please enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Webhook URL must use HTTPS for security.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    return { ok: false, reason: 'Local or internal hostnames are not permitted.' };
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrLocalIp(hostname)) {
      return { ok: false, reason: 'Private or loopback IP addresses are not permitted.' };
    }
  }

  return { ok: true, url: parsed };
}
