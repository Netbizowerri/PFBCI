import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

// Ephemeral fallback signing key in memory when SESSION_SECRET env var is not configured.
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

// Salted scrypt digest of the configured default admin credential (no plaintext password stored in source).
const DEFAULT_ADMIN_USERNAME = 'PFBCI admin';
const DEFAULT_PASSWORD_SALT = '510e15ba2b7ddc899e3eb31188304e9b';
const DEFAULT_PASSWORD_HASH =
  '2c358de2c30a4688e8234f6118c20ee2010b41ac93bedb6bd7dc63f1647feea4edc57b3f90e1fb4e01850d91815409ee10f03b381cdaa0aa7545920a9f673182';

interface RateLimitEntry {
  attempts: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateLimitEntry>();

function safeEqualHex(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function safeEqualText(a: string, b: string): boolean {
  const aDigest = crypto.createHash('sha256').update(a).digest();
  const bDigest = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aDigest, bDigest);
}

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

export function verifyAdminCredentials(identifier: string, password: string): {
  valid: boolean;
  username: string;
} {
  const envUsername = process.env.ADMIN_USERNAME?.trim();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  const expectedUsername = envUsername || DEFAULT_ADMIN_USERNAME;

  const normalizedInput = identifier.trim().replace(/\s+/g, ' ').toLowerCase();
  const normalizedExpected = expectedUsername.trim().replace(/\s+/g, ' ').toLowerCase();
  const matchesUsername = safeEqualText(normalizedInput, normalizedExpected);
  const matchesDefaultEmail = !envUsername && safeEqualText(normalizedInput, 'admissions@pfbci.org.ng');
  const usernameMatches = matchesUsername || matchesDefaultEmail;

  let passwordMatches = false;
  if (envPassword) {
    passwordMatches = safeEqualText(password, envPassword);
  } else {
    const derivedHash = crypto.scryptSync(password, DEFAULT_PASSWORD_SALT, 64).toString('hex');
    passwordMatches = safeEqualHex(derivedHash, DEFAULT_PASSWORD_HASH);
  }

  return {
    valid: usernameMatches && passwordMatches,
    username: expectedUsername,
  };
}

export interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  iat: number;
  exp: number;
}

export function signAdminToken(username: string): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    sub: username,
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
    if (parsed.role !== 'admin' || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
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

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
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

  req.adminUser = payload;
  next();
}
