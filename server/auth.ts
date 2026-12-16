import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { AppwriteException } from 'node-appwrite';
import { getAuthorizedAdminUser } from './appwrite.ts';

// Ephemeral fallback signing key in memory when SESSION_SECRET env var is not configured.
// An ephemeral key invalidates every admin session on restart and differs between
// serverless instances, so production deployments must set SESSION_SECRET.
const configuredSecret = process.env.SESSION_SECRET?.trim();
if (!configuredSecret) {
  console.warn(
    '[auth] SESSION_SECRET is not set. Using an ephemeral signing key; admin sessions will not survive a restart.',
  );
}
const SESSION_SECRET = configuredSecret || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface RateLimitEntry {
  attempts: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateLimitEntry>();

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.attempts >= 12) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();

  // Opportunistically drop expired entries so the map cannot grow without bound.
  if (loginAttempts.size > 1000) {
    for (const [key, value] of loginAttempts) {
      if (value.resetAt <= now) loginAttempts.delete(key);
    }
  }

  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { attempts: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  entry.attempts += 1;
}

export function clearLoginRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

export interface AdminTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin';
  iat: number;
  exp: number;
}

export function signAdminToken(user: { id: string; email: string; name: string }): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (
      parsed.role !== 'admin' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminTokenPayload;
}

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, message: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ ok: false, message: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  try {
    const adminUser = await getAuthorizedAdminUser(payload.sub);
    if (!adminUser) {
      res.status(401).json({ ok: false, message: 'This account is no longer authorised for admin access.' });
      return;
    }
    req.adminUser = payload;
    next();
  } catch (err) {
    if (err instanceof AppwriteException) {
      console.error('Admin verification failed:', err.code, err.type);
      res.status(503).json({ ok: false, message: 'Unable to verify admin session right now. Please try again.' });
      return;
    }
    console.error('Admin verification error:', err instanceof Error ? err.message : err);
    res.status(503).json({ ok: false, message: 'Unable to verify admin session right now. Please try again.' });
  }
}
