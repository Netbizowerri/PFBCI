/**
 * Provisions the PFBCI Appwrite database schema (idempotent).
 *
 * Usage: npm run appwrite:setup
 * Requires APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, APPWRITE_DATABASE_ID in .env.
 */
import 'dotenv/config';
import { Client, TablesDB, Users, Query, ID } from 'node-appwrite';

const endpoint = process.env.APPWRITE_ENDPOINT?.trim();
const projectId = process.env.APPWRITE_PROJECT_ID?.trim();
const apiKey = process.env.APPWRITE_API_KEY?.trim();
const databaseId = process.env.APPWRITE_DATABASE_ID?.trim();
const adminEmail = process.env.APPWRITE_ADMIN_EMAIL?.trim().toLowerCase();

if (!endpoint || !projectId || !apiKey || !databaseId) {
  console.error('Missing required APPWRITE_* environment variables in .env');
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const tablesDB = new TablesDB(client);
const users = new Users(client);

/** @typedef {{ key: string, type: 'varchar'|'text'|'longtext'|'integer'|'boolean', size?: number }} ColumnDef */
/** @typedef {{ key: string, type: 'key'|'unique'|'fulltext', columns: string[] }} IndexDef */

/** @type {Record<string, { name: string, columns: ColumnDef[] }>} */
const SCHEMA = {
  applications: {
    name: 'Applications',
    columns: [
      { key: 'referenceNumber', type: 'varchar', size: 60 },
      { key: 'fullName', type: 'varchar', size: 255 },
      { key: 'email', type: 'varchar', size: 320 },
      { key: 'phone', type: 'varchar', size: 60 },
      { key: 'whatsappPreferred', type: 'boolean' },
      { key: 'gender', type: 'varchar', size: 20 },
      { key: 'dateOfBirth', type: 'varchar', size: 40 },
      { key: 'nationality', type: 'varchar', size: 120 },
      { key: 'countryOfResidence', type: 'varchar', size: 120 },
      { key: 'level', type: 'varchar', size: 60 },
      { key: 'programSlug', type: 'varchar', size: 255 },
      { key: 'programTitle', type: 'varchar', size: 255 },
      { key: 'mode', type: 'varchar', size: 30 },
      { key: 'preferredStart', type: 'varchar', size: 120 },
      { key: 'formFeeNGN', type: 'integer' },
      { key: 'highestQualification', type: 'varchar', size: 255 },
      { key: 'churchName', type: 'varchar', size: 255 },
      { key: 'pastorName', type: 'varchar', size: 255 },
      { key: 'ministerialRole', type: 'varchar', size: 255 },
      { key: 'yearsInMinistry', type: 'varchar', size: 20 },
      { key: 'testimony', type: 'longtext' },
      { key: 'paymentStatus', type: 'varchar', size: 40 },
      { key: 'approvalStatus', type: 'varchar', size: 40 },
      { key: 'amountPaid', type: 'varchar', size: 80 },
      { key: 'transferDate', type: 'varchar', size: 60 },
      { key: 'bankUsed', type: 'varchar', size: 120 },
      { key: 'paymentNote', type: 'longtext' },
      { key: 'adminNotes', type: 'longtext' },
      { key: 'approvedAt', type: 'varchar', size: 60 },
      { key: 'approvedBy', type: 'varchar', size: 120 },
    ],
  },
  submissions: {
    name: 'Form Submissions',
    columns: [
      { key: 'formType', type: 'varchar', size: 40 },
      { key: 'fullName', type: 'varchar', size: 255 },
      { key: 'email', type: 'varchar', size: 320 },
      { key: 'phone', type: 'varchar', size: 60 },
      { key: 'subject', type: 'varchar', size: 255 },
      { key: 'summary', type: 'longtext' },
      { key: 'payload', type: 'longtext' },
    ],
  },
  crm_contacts: {
    name: 'CRM Contacts',
    columns: [
      { key: 'fullName', type: 'varchar', size: 255 },
      { key: 'email', type: 'varchar', size: 320 },
      { key: 'phone', type: 'varchar', size: 60 },
      { key: 'sourceForms', type: 'longtext' },
      { key: 'latestFormType', type: 'varchar', size: 40 },
      { key: 'programInterest', type: 'varchar', size: 255 },
      { key: 'country', type: 'varchar', size: 120 },
      { key: 'paymentStatus', type: 'varchar', size: 40 },
      { key: 'approvalStatus', type: 'varchar', size: 40 },
      { key: 'applicationRef', type: 'varchar', size: 60 },
      { key: 'privyrSyncStatus', type: 'varchar', size: 40 },
      { key: 'privyrLastSyncedAt', type: 'varchar', size: 60 },
      { key: 'lastMessageSentAt', type: 'varchar', size: 60 },
      { key: 'createdAt', type: 'varchar', size: 60 },
      { key: 'updatedAt', type: 'varchar', size: 60 },
    ],
  },
  analytics_events: {
    name: 'Analytics Events',
    columns: [
      { key: 'eventType', type: 'varchar', size: 60 },
      { key: 'path', type: 'varchar', size: 320 },
      { key: 'referrer', type: 'varchar', size: 520 },
      { key: 'deviceType', type: 'varchar', size: 30 },
      { key: 'sessionId', type: 'varchar', size: 120 },
      { key: 'props', type: 'longtext' },
    ],
  },
  email_logs: {
    name: 'Email Logs',
    columns: [
      { key: 'direction', type: 'varchar', size: 40 },
      { key: 'to', type: 'varchar', size: 320 },
      { key: 'from', type: 'varchar', size: 320 },
      { key: 'subject', type: 'varchar', size: 255 },
      { key: 'bodyPreview', type: 'longtext' },
      { key: 'formType', type: 'varchar', size: 40 },
      { key: 'provider', type: 'varchar', size: 40 },
      { key: 'status', type: 'varchar', size: 40 },
      { key: 'errorMessage', type: 'longtext' },
    ],
  },
  privyr_logs: {
    name: 'Privyr Logs',
    columns: [
      { key: 'action', type: 'varchar', size: 40 },
      { key: 'audience', type: 'varchar', size: 255 },
      { key: 'recipientCount', type: 'integer' },
      { key: 'subject', type: 'varchar', size: 255 },
      { key: 'messagePreview', type: 'longtext' },
      { key: 'statusCode', type: 'integer' },
      { key: 'ok', type: 'boolean' },
      { key: 'responsePreview', type: 'longtext' },
    ],
  },
  settings: {
    name: 'Settings',
    columns: [
      { key: 'webhookUrl', type: 'varchar', size: 520 },
      { key: 'authHeaderName', type: 'varchar', size: 120 },
      { key: 'authHeaderValue', type: 'varchar', size: 520 },
      { key: 'autoSyncOnSubmit', type: 'boolean' },
      { key: 'updatedAt', type: 'varchar', size: 60 },
    ],
  },
};

/**
 * Indexes keep the equality lookups used by the API fast. Without them Appwrite
 * rejects `Query.equal`, and the API falls back to a full table scan.
 * @type {Record<string, IndexDef[]>}
 */
const INDEXES = {
  applications: [
    { key: 'idx_email', type: 'key', columns: ['email'] },
    { key: 'idx_reference', type: 'key', columns: ['referenceNumber'] },
    { key: 'idx_approval', type: 'key', columns: ['approvalStatus'] },
  ],
  submissions: [{ key: 'idx_form_type', type: 'key', columns: ['formType'] }],
  crm_contacts: [{ key: 'idx_email', type: 'key', columns: ['email'] }],
  analytics_events: [
    { key: 'idx_event_type', type: 'key', columns: ['eventType'] },
    { key: 'idx_session', type: 'key', columns: ['sessionId'] },
  ],
  email_logs: [{ key: 'idx_form_type', type: 'key', columns: ['formType'] }],
  privyr_logs: [{ key: 'idx_action', type: 'key', columns: ['action'] }],
  settings: [],
};

async function ensureDatabase() {
  const list = await tablesDB.list();
  const existing = list.databases.find((db) => db.$id === databaseId);
  if (existing) {
    console.log(`Database ${databaseId} already exists.`);
    return;
  }
  await tablesDB.create({ databaseId, name: 'PFBCI' });
  console.log(`Created database ${databaseId}.`);
}

async function ensureTable(tableId, name) {
  try {
    await tablesDB.getTable({ databaseId, tableId });
    return;
  } catch (err) {
    if (err.code !== 404) throw err;
  }
  await tablesDB.createTable({ databaseId, tableId, name });
  console.log(`Created table ${tableId}.`);
}

async function listAllColumns(tableId) {
  const all = [];
  const pageSize = 100;
  let offset = 0;
  for (;;) {
    const response = await tablesDB.listColumns({
      databaseId,
      tableId,
      queries: [Query.limit(pageSize), Query.offset(offset)],
    });
    const columns = response.columns || [];
    all.push(...columns);
    if (columns.length < pageSize) break;
    offset += pageSize;
  }
  return all;
}

async function createColumn(tableId, col) {
  switch (col.type) {
    case 'varchar':
      await tablesDB.createVarcharColumn({
        databaseId, tableId, key: col.key, size: col.size || 255, required: false,
      });
      break;
    case 'text':
      await tablesDB.createTextColumn({ databaseId, tableId, key: col.key, required: false });
      break;
    case 'longtext':
      await tablesDB.createLongtextColumn({ databaseId, tableId, key: col.key, required: false });
      break;
    case 'integer':
      await tablesDB.createIntegerColumn({ databaseId, tableId, key: col.key, required: false });
      break;
    case 'boolean':
      await tablesDB.createBooleanColumn({ databaseId, tableId, key: col.key, required: false });
      break;
    default:
      throw new Error(`Unsupported column type: ${col.type}`);
  }
}

async function listAllIndexes(tableId) {
  const all = [];
  const pageSize = 100;
  let offset = 0;
  for (;;) {
    const response = await tablesDB.listIndexes({
      databaseId,
      tableId,
      queries: [Query.limit(pageSize), Query.offset(offset)],
    });
    const indexes = response.indexes || [];
    all.push(...indexes);
    if (indexes.length < pageSize) break;
    offset += pageSize;
  }
  return all;
}

async function waitForColumns(tableId) {
  const deadline = Date.now() + 90_000;
  for (;;) {
    const list = await listAllColumns(tableId);
    const pending = list.filter((c) => c.status && c.status !== 'available');
    const failed = pending.filter((c) => c.status === 'failed' || c.status === 'stuck');
    if (failed.length > 0) {
      throw new Error(`Column creation failed in ${tableId}: ${failed.map((c) => `${c.key}(${c.status})`).join(', ')}`);
    }
    if (pending.length === 0) return;
    if (Date.now() > deadline) {
      throw new Error(`Timed out waiting for columns in ${tableId}: ${pending.map((c) => c.key).join(', ')}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
}

async function waitForIndexes(tableId) {
  const deadline = Date.now() + 90_000;
  for (;;) {
    const list = await listAllIndexes(tableId);
    const pending = list.filter((i) => i.status && i.status !== 'available');
    const failed = pending.filter((i) => i.status === 'failed' || i.status === 'stuck');
    if (failed.length > 0) {
      throw new Error(`Index creation failed in ${tableId}: ${failed.map((i) => `${i.key}(${i.status})`).join(', ')}`);
    }
    if (pending.length === 0) return;
    if (Date.now() > deadline) {
      throw new Error(`Timed out waiting for indexes in ${tableId}: ${pending.map((i) => i.key).join(', ')}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
}

async function ensureAdminUser() {
  if (!adminEmail) {
    console.log('APPWRITE_ADMIN_EMAIL is empty; skipping admin user check.');
    return;
  }
  const list = await users.list({ queries: [Query.equal('email', adminEmail)] });
  const existing = list.users.find((u) => u.email.toLowerCase() === adminEmail);
  if (existing) {
    if (!existing.labels.includes('admin')) {
      await users.updateLabels({ userId: existing.$id, labels: [...existing.labels, 'admin'] });
      console.log(`Added "admin" label to existing user ${existing.email}.`);
    } else {
      console.log(`Admin user ${existing.email} already exists (id: ${existing.$id}).`);
    }
    return;
  }
  console.log(`\nNo Appwrite Auth user exists for ${adminEmail}.`);
  console.log('Create the admin user in Appwrite Console → Auth → Users:');
  console.log(`  Email: ${adminEmail}`);
  console.log('  Password: choose a strong password and keep it private.');
  console.log('  Label: admin');
}

async function main() {
  await ensureDatabase();
  for (const [tableId, def] of Object.entries(SCHEMA)) {
    await ensureTable(tableId, def.name);

    const existingColumns = await listAllColumns(tableId);
    const existingKeys = new Set(existingColumns.map((c) => c.key));
    let createdColumns = 0;
    for (const col of def.columns) {
      if (existingKeys.has(col.key)) continue;
      await createColumn(tableId, col);
      createdColumns += 1;
    }
    if (createdColumns > 0) {
      console.log(`Created ${createdColumns} column(s) in ${tableId}; waiting for availability...`);
      await waitForColumns(tableId);
    }

    const existingIndexes = await listAllIndexes(tableId);
    const existingIndexKeys = new Set(existingIndexes.map((i) => i.key));
    let createdIndexes = 0;
    for (const indexDef of INDEXES[tableId] || []) {
      if (existingIndexKeys.has(indexDef.key)) continue;
      await tablesDB.createIndex({
        databaseId,
        tableId,
        key: indexDef.key,
        type: indexDef.type,
        columns: indexDef.columns,
      });
      createdIndexes += 1;
    }
    if (createdIndexes > 0) {
      console.log(`Created ${createdIndexes} index(es) in ${tableId}; waiting for availability...`);
      await waitForIndexes(tableId);
    }

    console.log(`Table ${tableId} ready (${def.columns.length} columns, ${(INDEXES[tableId] || []).length} indexes).`);
  }
  await ensureAdminUser();
  console.log('\nAppwrite schema setup complete.');
}

main().catch((err) => {
  console.error('Setup failed:', err?.code ? `[${err.code}] ${err.message}` : err);
  process.exit(1);
});
