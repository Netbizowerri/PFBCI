import { addPrivyrLog, mutateStore, readStore } from './store.ts';
import { validateSafeWebhookUrl } from './security.ts';
import type { CrmContact, PrivyrLogRecord } from './types.ts';

function resolvePrivyrSettings() {
  const store = readStore();
  const envUrl = process.env.PRIVYR_WEBHOOK_URL?.trim();
  const webhookUrl = envUrl || store.privyrConfig.webhookUrl.trim();
  return {
    webhookUrl,
    authHeaderName: store.privyrConfig.authHeaderName.trim() || 'Authorization',
    authHeaderValue: store.privyrConfig.authHeaderValue.trim(),
    autoSyncOnSubmit: store.privyrConfig.autoSyncOnSubmit,
    source: envUrl ? ('env' as const) : ('dashboard' as const),
  };
}

async function postToPrivyrWebhook(
  webhookUrl: string,
  authHeaderName: string,
  authHeaderValue: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; statusCode: number | null; responsePreview: string }> {
  const validation = validateSafeWebhookUrl(webhookUrl);
  if (!validation.ok) {
    return {
      ok: false,
      statusCode: null,
      responsePreview: validation.reason,
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (authHeaderName && authHeaderValue) {
    headers[authHeaderName] = authHeaderValue;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(validation.url.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await response.text().catch(() => '');
    return {
      ok: response.ok,
      statusCode: response.status,
      responsePreview: text.slice(0, 240) || `HTTP ${response.status} ${response.statusText}`,
    };
  } catch (err) {
    return {
      ok: false,
      statusCode: null,
      responsePreview: err instanceof Error ? err.message : 'Network error contacting Privyr webhook.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncContactToPrivyr(
  contact: CrmContact,
  action: 'auto_sync' | 'manual_sync',
): Promise<PrivyrLogRecord> {
  const config = resolvePrivyrSettings();

  if (!config.webhookUrl) {
    const log = await addPrivyrLog({
      action,
      audience: contact.email,
      recipientCount: 1,
      subject: `CRM Sync (${contact.fullName})`,
      messagePreview: `Privyr webhook not configured yet — saved ${contact.fullName} in PFBCI CRM.`,
      statusCode: null,
      ok: false,
      responsePreview: 'Privyr Webhook URL is not configured in Settings.',
    });
    return log;
  }

  const payload = {
    source: 'Pillars of Fire Bible College International',
    event: action === 'auto_sync' ? 'new_lead_submission' : 'crm_lead_sync',
    lead_id: contact.id,
    name: contact.fullName,
    email: contact.email,
    phone: contact.phone,
    payment_status: contact.paymentStatus,
    approval_status: contact.approvalStatus,
    application_reference: contact.applicationRef || '',
    program_interest: contact.programInterest || '',
    country: contact.country || '',
    source_forms: contact.sourceForms.join(', '),
    timestamp: new Date().toISOString(),
  };

  const result = await postToPrivyrWebhook(
    config.webhookUrl,
    config.authHeaderName,
    config.authHeaderValue,
    payload,
  );

  const now = new Date().toISOString();
  await mutateStore((store) => {
    const target = store.crmContacts.find((c) => c.id === contact.id);
    if (target) {
      target.privyrSyncStatus = result.ok ? 'synced' : 'failed';
      target.privyrLastSyncedAt = now;
    }
  });

  return addPrivyrLog({
    action,
    audience: `${contact.fullName} (${contact.email})`,
    recipientCount: 1,
    subject: `Privyr Lead Sync: ${contact.fullName}`,
    messagePreview: `${contact.latestFormType} · ${contact.paymentStatus.toUpperCase()}`,
    statusCode: result.statusCode,
    ok: result.ok,
    responsePreview: result.responsePreview,
  });
}

export async function broadcastViaPrivyr(params: {
  audience: 'all' | 'paid' | 'unpaid' | 'selected';
  selectedIds?: string[];
  subject: string;
  message: string;
  channel?: string;
}): Promise<{ log: PrivyrLogRecord; deliveredCount: number; failedCount: number }> {
  const store = readStore();
  const config = resolvePrivyrSettings();

  let targets: CrmContact[] = [];
  if (params.audience === 'all') {
    targets = store.crmContacts;
  } else if (params.audience === 'paid') {
    targets = store.crmContacts.filter((c) => c.paymentStatus === 'paid');
  } else if (params.audience === 'unpaid') {
    targets = store.crmContacts.filter((c) => c.paymentStatus === 'unpaid');
  } else if (params.audience === 'selected' && Array.isArray(params.selectedIds)) {
    const idSet = new Set(params.selectedIds);
    targets = store.crmContacts.filter((c) => idSet.has(c.id));
  }

  if (targets.length === 0) {
    const log = await addPrivyrLog({
      action: 'broadcast',
      audience: params.audience,
      recipientCount: 0,
      subject: params.subject,
      messagePreview: params.message.slice(0, 160),
      statusCode: null,
      ok: false,
      responsePreview: 'No contacts matched the selected audience segment.',
    });
    return { log, deliveredCount: 0, failedCount: 0 };
  }

  if (!config.webhookUrl) {
    const log = await addPrivyrLog({
      action: 'broadcast',
      audience: `${params.audience} (${targets.length})`,
      recipientCount: targets.length,
      subject: params.subject,
      messagePreview: params.message.slice(0, 160),
      statusCode: null,
      ok: false,
      responsePreview: 'Privyr Webhook URL is not configured. Add your Privyr webhook URL in Settings.',
    });
    return { log, deliveredCount: 0, failedCount: targets.length };
  }

  let deliveredCount = 0;
  let failedCount = 0;
  let lastStatusCode: number | null = null;
  let lastResponsePreview = '';

  // Dispatch structured Privyr broadcast event for each recipient so Privyr workflows trigger per contact
  for (const contact of targets) {
    const personalizedMessage = params.message
      .replaceAll('{{name}}', contact.fullName)
      .replaceAll('{{reference}}', contact.applicationRef || 'N/A');

    const payload = {
      source: 'Pillars of Fire Bible College International',
      event: 'crm_broadcast_message',
      channel: params.channel || 'privyr_followup',
      audience_segment: params.audience,
      subject: params.subject,
      message: personalizedMessage,
      name: contact.fullName,
      email: contact.email,
      phone: contact.phone,
      payment_status: contact.paymentStatus,
      approval_status: contact.approvalStatus,
      program_interest: contact.programInterest,
      application_reference: contact.applicationRef || '',
      timestamp: new Date().toISOString(),
    };

    const result = await postToPrivyrWebhook(
      config.webhookUrl,
      config.authHeaderName,
      config.authHeaderValue,
      payload,
    );
    lastStatusCode = result.statusCode;
    lastResponsePreview = result.responsePreview;

    if (result.ok) {
      deliveredCount += 1;
    } else {
      failedCount += 1;
    }
  }

  const now = new Date().toISOString();
  const targetIds = new Set(targets.map((t) => t.id));
  await mutateStore((draft) => {
    for (const c of draft.crmContacts) {
      if (targetIds.has(c.id)) {
        c.privyrSyncStatus = deliveredCount > 0 ? 'synced' : 'failed';
        c.privyrLastSyncedAt = now;
        if (deliveredCount > 0) {
          c.lastMessageSentAt = now;
        }
      }
    }
  });

  const log = await addPrivyrLog({
    action: 'broadcast',
    audience: `${params.audience} (${targets.length} recipients)`,
    recipientCount: targets.length,
    subject: params.subject,
    messagePreview: params.message.slice(0, 160),
    statusCode: lastStatusCode,
    ok: deliveredCount > 0 && failedCount === 0,
    responsePreview: `${deliveredCount} sent, ${failedCount} failed · ${lastResponsePreview}`,
  });

  return { log, deliveredCount, failedCount };
}

export async function testPrivyrWebhook(): Promise<PrivyrLogRecord> {
  const config = resolvePrivyrSettings();
  if (!config.webhookUrl) {
    return addPrivyrLog({
      action: 'test',
      audience: 'Webhook Test',
      recipientCount: 0,
      subject: 'Privyr Connection Test',
      messagePreview: 'No Privyr webhook URL configured.',
      statusCode: null,
      ok: false,
      responsePreview: 'Please save a valid HTTPS Privyr Webhook URL first.',
    });
  }

  const result = await postToPrivyrWebhook(
    config.webhookUrl,
    config.authHeaderName,
    config.authHeaderValue,
    {
      source: 'Pillars of Fire Bible College International',
      event: 'webhook_test',
      name: 'PFBCI Test Lead',
      email: 'admissions@pfbci.org.ng',
      phone: '+2348036372313',
      payment_status: 'unpaid',
      message: 'Test connectivity payload from PFBCI Admin Dashboard.',
      timestamp: new Date().toISOString(),
    },
  );

  return addPrivyrLog({
    action: 'test',
    audience: 'Test Payload',
    recipientCount: 1,
    subject: 'Privyr Webhook Test',
    messagePreview: 'Sample connectivity payload sent to Privyr.',
    statusCode: result.statusCode,
    ok: result.ok,
    responsePreview: result.responsePreview,
  });
}

export { resolvePrivyrSettings };
