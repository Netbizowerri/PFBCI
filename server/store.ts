import { AppwriteException, ID, Query } from 'node-appwrite';
import { getAppwriteConfig, getTablesDB } from './appwrite.ts';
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

const TABLES = {
  applications: 'applications',
  submissions: 'submissions',
  crmContacts: 'crm_contacts',
  analyticsEvents: 'analytics_events',
  emailLogs: 'email_logs',
  privyrLogs: 'privyr_logs',
  settings: 'settings',
} as const;

const APPWRITE_DATE_KEYS = new Set(['$id', '$sequence', '$tableId', '$databaseId', '$createdAt', '$updatedAt', '$permissions']);

interface RowBase {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  [key: string]: unknown;
}

type Row = RowBase & Record<string, unknown>;

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function optStr(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || raw.trim() === '') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function compact(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) {
      out[key] = value;
    }
  }
  return out;
}

async function listAllRows(tableId: string): Promise<Row[]> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const pageSize = 100;
  const all: Row[] = [];
  let offset = 0;

  for (;;) {
    const response = await db.listRows({
      databaseId,
      tableId,
      // Ordering by the primary key keeps offset pagination stable across pages.
      queries: [Query.orderAsc('$id'), Query.limit(pageSize), Query.offset(offset)],
    });
    const rows = (response.rows || []) as Row[];
    all.push(...rows);
    if (rows.length < pageSize) break;
    offset += pageSize;
    if (offset > 50_000) break;
  }
  return all;
}

/**
 * Uses an indexed equality query when the column is indexed, and transparently
 * falls back to a table scan if Appwrite rejects the query (e.g. an index has not
 * been provisioned yet by `npm run appwrite:setup`).
 */
async function findRowsByColumn(tableId: string, column: string, value: string): Promise<Row[]> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  try {
    const response = await db.listRows({
      databaseId,
      tableId,
      queries: [Query.equal(column, value), Query.limit(100)],
    });
    return (response.rows || []) as Row[];
  } catch (err) {
    if (err instanceof AppwriteException) {
      const rows = await listAllRows(tableId);
      const target = value.trim().toLowerCase();
      return rows.filter((row) => str(row[column]).trim().toLowerCase() === target);
    }
    throw err;
  }
}

function sortNewest<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}

export function defaultPrivyrConfig(): PrivyrConfig {
  return {
    webhookUrl: (process.env.PRIVYR_WEBHOOK_URL || '').trim(),
    authHeaderName: 'Authorization',
    authHeaderValue: '',
    autoSyncOnSubmit: true,
    updatedAt: new Date().toISOString(),
  };
}

function mapApplication(row: Row): ApplicationRecord {
  return {
    id: row.$id,
    referenceNumber: str(row.referenceNumber),
    fullName: str(row.fullName),
    email: str(row.email),
    phone: str(row.phone),
    whatsappPreferred: bool(row.whatsappPreferred),
    gender: (str(row.gender) === 'Female' ? 'Female' : 'Male') as ApplicationRecord['gender'],
    dateOfBirth: str(row.dateOfBirth),
    nationality: str(row.nationality),
    countryOfResidence: str(row.countryOfResidence),
    level: str(row.level),
    programSlug: str(row.programSlug),
    programTitle: str(row.programTitle),
    mode: (str(row.mode) === 'on-campus' ? 'on-campus' : 'online') as ApplicationRecord['mode'],
    preferredStart: str(row.preferredStart),
    formFeeNGN: num(row.formFeeNGN),
    highestQualification: str(row.highestQualification),
    churchName: str(row.churchName),
    pastorName: str(row.pastorName),
    ministerialRole: str(row.ministerialRole),
    yearsInMinistry: str(row.yearsInMinistry),
    testimony: str(row.testimony),
    paymentStatus: (str(row.paymentStatus) || 'unpaid') as ApplicationRecord['paymentStatus'],
    approvalStatus: (str(row.approvalStatus) || 'pending') as ApplicationRecord['approvalStatus'],
    amountPaid: optStr(row.amountPaid),
    transferDate: optStr(row.transferDate),
    bankUsed: optStr(row.bankUsed),
    paymentNote: optStr(row.paymentNote),
    adminNotes: optStr(row.adminNotes),
    approvedAt: optStr(row.approvedAt),
    approvedBy: optStr(row.approvedBy),
    createdAt: row.$createdAt || str(row.createdAt),
    updatedAt: row.$updatedAt || str(row.updatedAt),
  };
}

function applicationToRowData(app: Partial<ApplicationRecord>): Record<string, unknown> {
  return compact({
    referenceNumber: app.referenceNumber,
    fullName: app.fullName,
    email: app.email,
    phone: app.phone,
    whatsappPreferred: app.whatsappPreferred,
    gender: app.gender,
    dateOfBirth: app.dateOfBirth,
    nationality: app.nationality,
    countryOfResidence: app.countryOfResidence,
    level: app.level,
    programSlug: app.programSlug,
    programTitle: app.programTitle,
    mode: app.mode,
    preferredStart: app.preferredStart,
    formFeeNGN: app.formFeeNGN,
    highestQualification: app.highestQualification,
    churchName: app.churchName,
    pastorName: app.pastorName,
    ministerialRole: app.ministerialRole,
    yearsInMinistry: app.yearsInMinistry,
    testimony: app.testimony,
    paymentStatus: app.paymentStatus,
    approvalStatus: app.approvalStatus,
    amountPaid: app.amountPaid,
    transferDate: app.transferDate,
    bankUsed: app.bankUsed,
    paymentNote: app.paymentNote,
    adminNotes: app.adminNotes,
    approvedAt: app.approvedAt,
    approvedBy: app.approvedBy,
  });
}

function mapSubmission(row: Row): FormSubmissionRecord {
  return {
    id: row.$id,
    formType: (str(row.formType) || 'contact') as FormType,
    fullName: str(row.fullName),
    email: str(row.email),
    phone: str(row.phone),
    subject: str(row.subject),
    summary: str(row.summary),
    payload: parseJson<Record<string, unknown>>(row.payload, {}),
    createdAt: row.$createdAt,
  };
}

function submissionToRowData(submission: Omit<FormSubmissionRecord, 'id' | 'createdAt'>): Record<string, unknown> {
  return compact({
    formType: submission.formType,
    fullName: submission.fullName,
    email: submission.email,
    phone: submission.phone,
    subject: submission.subject,
    summary: submission.summary,
    payload: JSON.stringify(submission.payload ?? {}),
  });
}

function mapCrmContact(row: Row): CrmContact {
  const sourceForms = parseJson<string[]>(row.sourceForms, []);
  return {
    id: row.$id,
    fullName: str(row.fullName),
    email: str(row.email),
    phone: str(row.phone),
    sourceForms: Array.isArray(sourceForms) ? (sourceForms as FormType[]) : [],
    latestFormType: (str(row.latestFormType) || 'contact') as FormType,
    programInterest: str(row.programInterest),
    country: str(row.country),
    paymentStatus: (str(row.paymentStatus) === 'paid' ? 'paid' : 'unpaid') as CrmContact['paymentStatus'],
    approvalStatus: (str(row.approvalStatus) || 'lead') as CrmContact['approvalStatus'],
    applicationRef: optStr(row.applicationRef),
    privyrSyncStatus: (str(row.privyrSyncStatus) || 'not_configured') as CrmContact['privyrSyncStatus'],
    privyrLastSyncedAt: optStr(row.privyrLastSyncedAt),
    lastMessageSentAt: optStr(row.lastMessageSentAt),
    createdAt: row.$createdAt || str(row.createdAt),
    updatedAt: row.$updatedAt || str(row.updatedAt),
  };
}

function crmContactToRowData(contact: Partial<CrmContact>): Record<string, unknown> {
  return compact({
    fullName: contact.fullName,
    email: contact.email,
    phone: contact.phone,
    sourceForms: contact.sourceForms ? JSON.stringify(contact.sourceForms) : undefined,
    latestFormType: contact.latestFormType,
    programInterest: contact.programInterest,
    country: contact.country,
    paymentStatus: contact.paymentStatus,
    approvalStatus: contact.approvalStatus,
    applicationRef: contact.applicationRef,
    privyrSyncStatus: contact.privyrSyncStatus,
    privyrLastSyncedAt: contact.privyrLastSyncedAt,
    lastMessageSentAt: contact.lastMessageSentAt,
  });
}

function mapAnalyticsEvent(row: Row): AnalyticsEvent {
  const propsRaw = row.props;
  const props = typeof propsRaw === 'string' && propsRaw.trim() !== '' ? parseJson<Record<string, string>>(propsRaw, {}) : undefined;
  return {
    id: row.$id,
    eventType: str(row.eventType) as AnalyticsEvent['eventType'],
    path: str(row.path, '/'),
    referrer: str(row.referrer),
    deviceType: (str(row.deviceType) || 'desktop') as AnalyticsEvent['deviceType'],
    sessionId: str(row.sessionId, 'anonymous'),
    props: props && Object.keys(props).length > 0 ? props : undefined,
    createdAt: row.$createdAt,
  };
}

function mapEmailLog(row: Row): EmailLogRecord {
  return {
    id: row.$id,
    direction: str(row.direction) as EmailLogRecord['direction'],
    to: str(row.to),
    from: str(row.from),
    subject: str(row.subject),
    bodyPreview: str(row.bodyPreview),
    formType: str(row.formType) as EmailLogRecord['formType'],
    provider: str(row.provider) as EmailLogRecord['provider'],
    status: str(row.status) as EmailLogRecord['status'],
    errorMessage: optStr(row.errorMessage),
    createdAt: row.$createdAt,
  };
}

function mapPrivyrLog(row: Row): PrivyrLogRecord {
  return {
    id: row.$id,
    action: str(row.action) as PrivyrLogRecord['action'],
    audience: str(row.audience),
    recipientCount: num(row.recipientCount),
    subject: str(row.subject),
    messagePreview: str(row.messagePreview),
    statusCode: typeof row.statusCode === 'number' ? row.statusCode : null,
    ok: bool(row.ok),
    responsePreview: str(row.responsePreview),
    createdAt: row.$createdAt,
  };
}

function mapPrivyrConfig(row: Row, defaults = defaultPrivyrConfig()): PrivyrConfig {
  return {
    webhookUrl: str(row.webhookUrl, defaults.webhookUrl),
    authHeaderName: str(row.authHeaderName, defaults.authHeaderName) || 'Authorization',
    authHeaderValue: str(row.authHeaderValue, defaults.authHeaderValue),
    autoSyncOnSubmit: bool(row.autoSyncOnSubmit, defaults.autoSyncOnSubmit),
    updatedAt: str(row.updatedAt) || row.$updatedAt || defaults.updatedAt,
  };
}

async function findCrmContactRowByEmail(email: string): Promise<Row | null> {
  const target = email.trim().toLowerCase();
  if (!target) return null;

  const matches = await findRowsByColumn(TABLES.crmContacts, 'email', target);
  const direct = matches.find((r) => str(r.email).trim().toLowerCase() === target);
  if (direct) return direct;

  // Legacy rows may have been stored with different casing; fall back to a scan.
  const rows = await listAllRows(TABLES.crmContacts);
  return rows.find((r) => str(r.email).trim().toLowerCase() === target) ?? null;
}

export async function readStore(): Promise<StoreData> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();

  const [
    applicationRows,
    submissionRows,
    crmRows,
    analyticsRows,
    emailRows,
    privyrLogRows,
    privyrConfig,
  ] = await Promise.all([
    listAllRows(TABLES.applications),
    listAllRows(TABLES.submissions),
    listAllRows(TABLES.crmContacts),
    listAllRows(TABLES.analyticsEvents),
    listAllRows(TABLES.emailLogs),
    listAllRows(TABLES.privyrLogs),
    getPrivyrConfig(),
  ]);

  return {
    analyticsEvents: sortNewest(analyticsRows.map(mapAnalyticsEvent)),
    applications: sortNewest(applicationRows.map(mapApplication)),
    crmContacts: sortNewest(crmRows.map(mapCrmContact)),
    submissions: sortNewest(submissionRows.map(mapSubmission)),
    emailLogs: sortNewest(emailRows.map(mapEmailLog)),
    privyrConfig,
    privyrLogs: sortNewest(privyrLogRows.map(mapPrivyrLog)),
  };
}

export async function getPrivyrConfig(): Promise<PrivyrConfig> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const defaults = defaultPrivyrConfig();
  try {
    const row = (await db.getRow({
      databaseId,
      tableId: TABLES.settings,
      rowId: 'privyr',
    })) as Row;
    return mapPrivyrConfig(row, defaults);
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 404) {
      return defaults;
    }
    throw err;
  }
}

export async function updatePrivyrConfig(config: Partial<PrivyrConfig>): Promise<PrivyrConfig> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const current = await getPrivyrConfig();
  const merged: PrivyrConfig = {
    ...current,
    ...config,
    updatedAt: new Date().toISOString(),
  };
  const data = compact({
    webhookUrl: merged.webhookUrl,
    authHeaderName: merged.authHeaderName,
    authHeaderValue: merged.authHeaderValue,
    autoSyncOnSubmit: merged.autoSyncOnSubmit,
    updatedAt: merged.updatedAt,
  });

  let row: Row;
  try {
    await db.getRow({ databaseId, tableId: TABLES.settings, rowId: 'privyr' });
    row = (await db.updateRow({
      databaseId,
      tableId: TABLES.settings,
      rowId: 'privyr',
      data,
    })) as Row;
  } catch (err) {
    if (!(err instanceof AppwriteException) || err.code !== 404) throw err;
    row = (await db.createRow({
      databaseId,
      tableId: TABLES.settings,
      rowId: 'privyr',
      data,
    })) as Row;
  }
  return mapPrivyrConfig(row, merged);
}

export async function appendAnalyticsEvent(
  input: Omit<AnalyticsEvent, 'id' | 'createdAt'>,
): Promise<AnalyticsEvent> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const data = compact({
    eventType: input.eventType,
    path: input.path,
    referrer: input.referrer,
    deviceType: input.deviceType,
    sessionId: input.sessionId,
    props: input.props && Object.keys(input.props).length > 0 ? JSON.stringify(input.props) : undefined,
  });
  const row = (await db.createRow({
    databaseId,
    tableId: TABLES.analyticsEvents,
    rowId: ID.unique(),
    data,
  })) as Row;
  return mapAnalyticsEvent(row);
}

async function upsertCrmContact(input: {
  fullName: string;
  email: string;
  phone?: string;
  formType: FormType;
  programInterest?: string;
  country?: string;
  paymentStatus?: 'paid' | 'unpaid';
  approvalStatus?: CrmContact['approvalStatus'];
  applicationRef?: string;
}): Promise<CrmContact> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existingRow = await findCrmContactRowByEmail(normalizedEmail);

  if (existingRow) {
    const existing = mapCrmContact(existingRow);
    const nextFullName =
      input.fullName.trim() && (existing.fullName === 'Newsletter Subscriber' || input.fullName.trim() !== 'Newsletter Subscriber')
        ? input.fullName.trim()
        : existing.fullName;
    const sourceForms = existing.sourceForms.includes(input.formType)
      ? existing.sourceForms
      : [...existing.sourceForms, input.formType];

    const patch: Partial<CrmContact> = {
      fullName: nextFullName,
      phone: input.phone?.trim() ? input.phone.trim() : existing.phone,
      sourceForms,
      latestFormType: input.formType,
      programInterest: input.programInterest?.trim() ? input.programInterest.trim() : existing.programInterest,
      country: input.country?.trim() ? input.country.trim() : existing.country,
      paymentStatus: input.paymentStatus ?? existing.paymentStatus,
      approvalStatus: input.approvalStatus ?? existing.approvalStatus,
      applicationRef: input.applicationRef ?? existing.applicationRef,
    };
    const row = (await db.updateRow({
      databaseId,
      tableId: TABLES.crmContacts,
      rowId: existingRow.$id,
      data: crmContactToRowData(patch),
    })) as Row;
    return mapCrmContact(row);
  }

  const created: Omit<CrmContact, 'id' | 'createdAt' | 'updatedAt'> = {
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
  };
  const row = (await db.createRow({
    databaseId,
    tableId: TABLES.crmContacts,
    rowId: ID.unique(),
    data: crmContactToRowData(created),
  })) as Row;
  return mapCrmContact(row);
}

export async function getCrmContact(id: string): Promise<CrmContact | null> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  try {
    const row = (await db.getRow({
      databaseId,
      tableId: TABLES.crmContacts,
      rowId: id,
    })) as Row;
    return mapCrmContact(row);
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 404) return null;
    throw err;
  }
}

export async function patchCrmContact(
  id: string,
  patch: Partial<
    Pick<
      CrmContact,
      'privyrSyncStatus' | 'privyrLastSyncedAt' | 'lastMessageSentAt' | 'paymentStatus' | 'approvalStatus'
    >
  >,
): Promise<CrmContact | null> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  try {
    const row = (await db.updateRow({
      databaseId,
      tableId: TABLES.crmContacts,
      rowId: id,
      data: compact(patch as Record<string, unknown>),
    })) as Row;
    return mapCrmContact(row);
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 404) return null;
    throw err;
  }
}

export async function patchCrmContacts(
  ids: string[],
  patch: Partial<
    Pick<
      CrmContact,
      'privyrSyncStatus' | 'privyrLastSyncedAt' | 'lastMessageSentAt' | 'paymentStatus' | 'approvalStatus'
    >
  >,
): Promise<void> {
  await Promise.all(ids.map((id) => patchCrmContact(id, patch).catch(() => null)));
}

export async function addEmailLogs(logs: Omit<EmailLogRecord, 'id' | 'createdAt'>[]): Promise<void> {
  if (logs.length === 0) return;
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  await Promise.all(
    logs.map((item) =>
      db.createRow({
        databaseId,
        tableId: TABLES.emailLogs,
        rowId: ID.unique(),
        data: compact({
          direction: item.direction,
          to: item.to,
          from: item.from,
          subject: item.subject,
          bodyPreview: item.bodyPreview,
          formType: item.formType,
          provider: item.provider,
          status: item.status,
          errorMessage: item.errorMessage,
        }),
      }),
    ),
  );
}

export async function addPrivyrLog(log: Omit<PrivyrLogRecord, 'id' | 'createdAt'>): Promise<PrivyrLogRecord> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();
  const row = (await db.createRow({
    databaseId,
    tableId: TABLES.privyrLogs,
    rowId: ID.unique(),
    data: compact({
      action: log.action,
      audience: log.audience,
      recipientCount: log.recipientCount,
      subject: log.subject,
      messagePreview: log.messagePreview,
      statusCode: log.statusCode ?? undefined,
      ok: log.ok,
      responsePreview: log.responsePreview,
    }),
  })) as Row;
  return mapPrivyrLog(row);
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
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();

  let savedApp: ApplicationRecord | null = null;
  if (params.application) {
    const row = (await db.createRow({
      databaseId,
      tableId: TABLES.applications,
      rowId: ID.unique(),
      data: applicationToRowData(params.application),
    })) as Row;
    savedApp = mapApplication(row);
  }

  if (params.paymentMatch) {
    const refUpper = params.paymentMatch.referenceNumber.trim().toUpperCase();
    const emailLower = params.paymentMatch.email.trim().toLowerCase();
    const appRows = await listAllRows(TABLES.applications);
    // Only compare non-empty values; otherwise a blank reference would match any
    // application that also has a blank reference.
    const matchedRow =
      (refUpper
        ? appRows.find((row) => str(row.referenceNumber).trim().toUpperCase() === refUpper)
        : undefined) ??
      (emailLower
        ? appRows.find((row) => str(row.email).trim().toLowerCase() === emailLower)
        : undefined);
    if (matchedRow) {
      const matched = mapApplication(matchedRow);
      const patch: Partial<ApplicationRecord> = {
        paymentStatus: matched.paymentStatus !== 'paid' ? 'pending_verification' : matched.paymentStatus,
        amountPaid: params.paymentMatch.amountPaid,
        transferDate: params.paymentMatch.transferDate,
        bankUsed: params.paymentMatch.bankUsed,
        paymentNote: params.paymentMatch.note ?? matched.paymentNote,
      };
      const row = (await db.updateRow({
        databaseId,
        tableId: TABLES.applications,
        rowId: matchedRow.$id,
        data: applicationToRowData(patch),
      })) as Row;
      savedApp = mapApplication(row);
    }
  }

  const submissionRow = (await db.createRow({
    databaseId,
    tableId: TABLES.submissions,
    rowId: ID.unique(),
    data: submissionToRowData(params.submission),
  })) as Row;
  const savedSubmission = mapSubmission(submissionRow);

  const crmContact = await upsertCrmContact({
    ...params.crmInput,
    approvalStatus: params.application ? 'pending' : undefined,
  });

  return { application: savedApp, crmContact, submission: savedSubmission };
}

export async function updateApplicationRecord(
  id: string,
  updater: (appRecord: ApplicationRecord) => void,
): Promise<ApplicationRecord | null> {
  const db = getTablesDB();
  const { databaseId } = getAppwriteConfig();

  let row: Row;
  try {
    row = (await db.getRow({ databaseId, tableId: TABLES.applications, rowId: id })) as Row;
  } catch (err) {
    if (err instanceof AppwriteException && err.code === 404) return null;
    throw err;
  }

  const appRecord = mapApplication(row);
  updater(appRecord);

  const updatedRow = (await db.updateRow({
    databaseId,
    tableId: TABLES.applications,
    rowId: id,
    data: applicationToRowData({
      paymentStatus: appRecord.paymentStatus,
      approvalStatus: appRecord.approvalStatus,
      adminNotes: appRecord.adminNotes,
      approvedAt: appRecord.approvedAt,
      approvedBy: appRecord.approvedBy,
      amountPaid: appRecord.amountPaid,
      transferDate: appRecord.transferDate,
      bankUsed: appRecord.bankUsed,
      paymentNote: appRecord.paymentNote,
    }),
  })) as Row;
  const updated = mapApplication(updatedRow);

  const crmRow = await findCrmContactRowByEmail(appRecord.email);
  if (crmRow) {
    await db
      .updateRow({
        databaseId,
        tableId: TABLES.crmContacts,
        rowId: crmRow.$id,
        data: {
          paymentStatus: updated.paymentStatus === 'paid' ? 'paid' : 'unpaid',
          approvalStatus: updated.approvalStatus,
        },
      })
      .catch(() => undefined);
  }

  return updated;
}
