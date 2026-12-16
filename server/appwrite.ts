import 'dotenv/config';
import { Account, AppwriteException, Client, TablesDB, Users } from 'node-appwrite';

export interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  apiKey: string;
  databaseId: string;
}

export function getAppwriteConfig(): AppwriteConfig {
  const endpoint = process.env.APPWRITE_ENDPOINT?.trim();
  const projectId = process.env.APPWRITE_PROJECT_ID?.trim();
  const apiKey = process.env.APPWRITE_API_KEY?.trim();
  const databaseId = process.env.APPWRITE_DATABASE_ID?.trim();

  if (!endpoint || !projectId || !apiKey || !databaseId) {
    throw new Error(
      'Appwrite is not configured. Set APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, and APPWRITE_DATABASE_ID in .env.',
    );
  }

  return { endpoint, projectId, apiKey, databaseId };
}

let cachedAdminClient: Client | null = null;

export function getAdminClient(): Client {
  if (!cachedAdminClient) {
    const cfg = getAppwriteConfig();
    cachedAdminClient = new Client()
      .setEndpoint(cfg.endpoint)
      .setProject(cfg.projectId)
      .setKey(cfg.apiKey);
  }
  return cachedAdminClient;
}

export function getTablesDB(): TablesDB {
  return new TablesDB(getAdminClient());
}

export function getUsers(): Users {
  return new Users(getAdminClient());
}

export function isAppwriteAdminUser(user: { email?: string; labels?: string[] }): boolean {
  const adminEmail = process.env.APPWRITE_ADMIN_EMAIL?.trim().toLowerCase();
  const hasAdminLabel = Array.isArray(user.labels) && user.labels.includes('admin');
  const matchesEmail = Boolean(
    adminEmail && user.email && user.email.trim().toLowerCase() === adminEmail,
  );
  return hasAdminLabel || matchesEmail;
}

export interface VerifiedAdminUser {
  id: string;
  email: string;
  name: string;
}

export type AdminLoginResult =
  | { valid: true; user: VerifiedAdminUser }
  | { valid: false; error: 'invalid' | 'forbidden' | 'unavailable'; message?: string };

/**
 * Verifies email/password against Appwrite Auth using a guest client, confirms the
 * authenticated user is an authorised admin, then discards the Appwrite session.
 * The app continues to issue its own short-lived signed bearer token.
 */
export async function verifyAdminLogin(email: string, password: string): Promise<AdminLoginResult> {
  let guestClient: Client;
  try {
    const cfg = getAppwriteConfig();
    guestClient = new Client().setEndpoint(cfg.endpoint).setProject(cfg.projectId);
  } catch {
    return {
      valid: false,
      error: 'unavailable',
      message: 'Authentication service is not configured.',
    };
  }

  let sessionId: string | null = null;
  let sessionUserId: string | null = null;

  try {
    const account = new Account(guestClient);
    const session = await account.createEmailPasswordSession({ email, password });
    sessionId = session.$id;
    sessionUserId = session.userId;

    // Look the authenticated user up via the server API key. Appwrite no longer
    // returns the session secret in the response body (it is cookie-only), so
    // the session's userId is the reliable bridge to the user record.
    const user = await getUsers().get({ userId: sessionUserId });

    // Do not leave unused Appwrite sessions behind; admin requests use our HMAC token.
    await getUsers()
      .deleteSession({ userId: sessionUserId, sessionId })
      .catch(() => undefined);
    sessionId = null;

    if (user.status === false || !isAppwriteAdminUser(user)) {
      return { valid: false, error: 'forbidden' };
    }

    return {
      valid: true,
      user: {
        id: user.$id,
        email: user.email,
        name: user.name || user.email,
      },
    };
  } catch (err) {
    if (sessionId && sessionUserId) {
      await getUsers()
        .deleteSession({ userId: sessionUserId, sessionId })
        .catch(() => undefined);
    }
    if (err instanceof AppwriteException) {
      if (err.code === 400 || err.code === 401 || err.code === 404) {
        return { valid: false, error: 'invalid' };
      }
      if (err.code === 403) {
        return { valid: false, error: 'forbidden' };
      }
      if (err.code === 429) {
        return {
          valid: false,
          error: 'unavailable',
          message: 'Too many sign-in attempts. Please try again in a few minutes.',
        };
      }
      return { valid: false, error: 'unavailable', message: err.message };
    }
    return { valid: false, error: 'unavailable', message: 'Authentication service is unreachable.' };
  }
}

const adminUserCache = new Map<string, { user: VerifiedAdminUser; expiresAt: number }>();
const ADMIN_CACHE_TTL_MS = 60_000;

/** Looks up an Appwrite Auth user and confirms they are still an authorised admin. */
export async function getAuthorizedAdminUser(userId: string): Promise<VerifiedAdminUser | null> {
  const cached = adminUserCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.user;
  }

  try {
    const user = await getUsers().get({ userId });
    if (user.status === false || !isAppwriteAdminUser(user)) {
      adminUserCache.delete(userId);
      return null;
    }
    const verified: VerifiedAdminUser = {
      id: user.$id,
      email: user.email,
      name: user.name || user.email,
    };
    // Keep the verification cache bounded so a long-lived process cannot grow it forever.
    if (adminUserCache.size >= 500) {
      const now = Date.now();
      for (const [key, value] of adminUserCache) {
        if (value.expiresAt <= now) adminUserCache.delete(key);
      }
    }
    adminUserCache.set(userId, { user: verified, expiresAt: Date.now() + ADMIN_CACHE_TTL_MS });
    return verified;
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 404) {
      adminUserCache.delete(userId);
      return null;
    }
    throw err;
  }
}
