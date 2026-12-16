import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  AnalyticsEvent,
  ApplicationRecord,
  CrmContact,
  EmailLogRecord,
  FormSubmissionRecord,
  FormType,
  PrivyrConfig,
  PrivyrLogRecord,
  StoreData,
} from './types.ts';

function resolveDataDir(): string {
  if (process.env.VERCEL === '1') {
    return path.join(os.tmpdir(), 'pfbci-data');
  }
  const localDir = path.resolve(process.cwd(), 'data');
  try {
    fs.mkdirSync(localDir, { recursive: true });
    return localDir;
  } catch {
    return path.join(os.tmpdir(), 'pfbci-data');
  }
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.join(DATA_DIR, 'pfbci-db.json');

function createDefaultStore(): StoreData {
  return {
    analyticsEvents: [],
    applications: [],
    crmContacts: [],
    submissions: [],
    emailLogs: [],
    privyrConfig: {
      webhookUrl: (process.env.PRIVYR_WEBHOOK_URL || '').trim(),
      authHeaderName: 'Authorization',
      authHeaderValue: '',
      autoSyncOnSubmit: true,
      updatedAt: new Date().toISOString(),
    },
    privyrLogs: [],
  };
}

let cachedStore: StoreData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function loadStoreFromDisk(): StoreData {
  if (cachedStore) return cachedStore;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    cachedStore = createDefaultStore();
    persistSync(cachedStore);
    return cachedStore;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const defaults = createDefaultStore();
    cachedStore = {
      analyticsEvents: Array.isArray(parsed.analyticsEvents) ? parsed.analyticsEvents : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      crmContacts: Array.isArray(parsed.crmContacts) ? parsed.crmContacts : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      emailLogs: Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [],
      privyrConfig: parsed.privyrConfig
        ? { ...defaults.privyrConfig, ...parsed.privyrConfig }
        : defaults.privyrConfig,
      privyrLogs: Array.isArray(parsed.privyrLogs) ? parsed.privyrLogs : [],
    };
    return cachedStore;
  } catch {
    cachedStore = createDefaultStore();
    return cachedStore;
  }
}

function persistSync(store: StoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function readStore(): StoreData {
  return loadStoreFromDisk();
}

export async function mutateStore<T>(updater: (store: StoreData) => T): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(() => {
    const store = loadStoreFromDisk();
    result = updater(store);
    persistSync(store);
  });
  await writeQueue;
  return result;
}

export async function appendAnalyticsEvent(
  input: Omit<AnalyticsEvent, 'id' | 'createdAt'>,
): Promise<AnalyticsEvent> {
  const event: AnalyticsEvent = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  await mutateStore((store) => {
    store.analyticsEvents.push(event);
    if (store.analyticsEvents.length > 5000) {
      store.analyticsEvents = store.analyticsEvents.slice(-5000);
    }
  });
  return event;
}

export function upsertCrmContactInStore(
  store: StoreData,
  input: {
    fullName: string;
    email: string;
    phone?: string;
    formType: FormType;
    programInterest?: string;
    country?: string;
    paymentStatus?: 'paid' | 'unpaid';
    approvalStatus?: 'pending' | 'approved' | 'rejected' | 'lead';
    applicationRef?: string;
  },
): CrmContact {
  const normalizedEmail = input.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const existing = store.crmContacts.find(
    (c) => c.email.trim().toLowerCase() === normalizedEmail,
  );

  if (existing) {
    if (input.fullName.trim() && existing.fullName === 'Newsletter Subscriber') {
      existing.fullName = input.fullName.trim();
    } else if (input.fullName.trim() && input.fullName !== 'Newsletter Subscriber') {
      existing.fullName = input.fullName.trim();
    }
    if (input.phone?.trim()) existing.phone = input.phone.trim();
    if (!existing.sourceForms.includes(input.formType)) {
      existing.sourceForms.push(input.formType);
    }
    existing.latestFormType = input.formType;
    if (input.programInterest?.trim()) existing.programInterest = input.programInterest.trim();
    if (input.country?.trim()) existing.country = input.country.trim();
    if (input.paymentStatus) existing.paymentStatus = input.paymentStatus;
    if (input.approvalStatus) existing.approvalStatus = input.approvalStatus;
    if (input.applicationRef) existing.applicationRef = input.applicationRef;
    existing.updatedAt = now;
    return existing;
  }

  const created: CrmContact = {
    id: crypto.randomUUID(),
    fullName: input.fullName.trim() || 'Website Lead',
    email: normalizedEmail,
    phone: input.phone?.trim() || '',
    sourceForms: [input.formType],
    latestFormType: input.formType,
    programInterest: input.programInterest?.trim() || '',
    country: input.country?.trim() || '',
    paymentStatus: input.paymentStatus || 'unpaid',
    approvalStatus: input.approvalStatus || 'lead',
    applicationRef: input.applicationRef,
    privyrSyncStatus: 'not_configured',
    createdAt: now,
    updatedAt: now,
  };
  store.crmContacts.unshift(created);
  return created;
}

export async function addEmailLogs(logs: Omit<EmailLogRecord, 'id' | 'createdAt'>[]): Promise<void> {
  if (logs.length === 0) return;
  const now = new Date().toISOString();
  await mutateStore((store) => {
    for (const item of logs) {
      store.emailLogs.unshift({
        ...item,
        id: crypto.randomUUID(),
        createdAt: now,
      });
    }
    if (store.emailLogs.length > 500) {
      store.emailLogs = store.emailLogs.slice(0, 500);
    }
  });
}

export async function addPrivyrLog(log: Omit<PrivyrLogRecord, 'id' | 'createdAt'>): Promise<PrivyrLogRecord> {
  const entry: PrivyrLogRecord = {
    ...log,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  await mutateStore((store) => {
    store.privyrLogs.unshift(entry);
    if (store.privyrLogs.length > 300) {
      store.privyrLogs = store.privyrLogs.slice(0, 300);
    }
  });
  return entry;
}

export async function saveApplicationAndSubmission(params: {
  application?: Omit<ApplicationRecord, 'id' | 'createdAt' | 'updatedAt'>;
  submission: Omit<FormSubmissionRecord, 'id' | 'createdAt'>;
  crmInput: {
    fullName: string;
    email: string;
    phone?: string;
    formType: FormType;
    programInterest?: string;
    country?: string;
    applicationRef?: string;
  };
  paymentMatch?: {
    referenceNumber: string;
    email: string;
    amountPaid: string;
    transferDate: string;
    bankUsed: string;
    note?: string;
  };
}): Promise<{ application: ApplicationRecord | null; crmContact: CrmContact; submission: FormSubmissionRecord }> {
  const now = new Date().toISOString();
  return mutateStore((store) => {
    let savedApp: ApplicationRecord | null = null;
    if (params.application) {
      savedApp = {
        ...params.application,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      store.applications.unshift(savedApp);
    }

    if (params.paymentMatch) {
      const refUpper = params.paymentMatch.referenceNumber.trim().toUpperCase();
      const emailLower = params.paymentMatch.email.trim().toLowerCase();
      const matched = store.applications.find(
        (app) =>
          app.referenceNumber.toUpperCase() === refUpper ||
          app.email.trim().toLowerCase() === emailLower,
      );
      if (matched) {
        if (matched.paymentStatus !== 'paid') {
          matched.paymentStatus = 'pending_verification';
        }
        matched.amountPaid = params.paymentMatch.amountPaid;
        matched.transferDate = params.paymentMatch.transferDate;
        matched.bankUsed = params.paymentMatch.bankUsed;
        if (params.paymentMatch.note) {
          matched.paymentNote = params.paymentMatch.note;
        }
        matched.updatedAt = now;
        savedApp = matched;
      }
    }

    const savedSubmission: FormSubmissionRecord = {
      ...params.submission,
      id: crypto.randomUUID(),
      createdAt: now,
    };
    store.submissions.unshift(savedSubmission);

    const crmContact = upsertCrmContactInStore(store, {
      ...params.crmInput,
      approvalStatus: params.application ? 'pending' : undefined,
    });

    return {
      application: savedApp,
      crmContact,
      submission: savedSubmission,
    };
  });
}

export async function updatePrivyrConfig(config: Partial<PrivyrConfig>): Promise<PrivyrConfig> {
  return mutateStore((store) => {
    store.privyrConfig = {
      ...store.privyrConfig,
      ...config,
      updatedAt: new Date().toISOString(),
    };
    return store.privyrConfig;
  });
}
