import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { z } from 'zod';
import {
  appendAnalyticsEvent,
  mutateStore,
  readStore,
  saveApplicationAndSubmission,
  updatePrivyrConfig,
} from './server/store.ts';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin,
  requireAdmin,
  signAdminToken,
  verifyAdminCredentials,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  getEmailProviderStatus,
  sendApprovalConfirmationEmail,
  sendFormNotificationEmails,
  sendTestAdminEmail,
} from './server/email.ts';
import {
  broadcastViaPrivyr,
  resolvePrivyrSettings,
  syncContactToPrivyr,
  testPrivyrWebhook,
} from './server/privyr.ts';
import { validateSafeWebhookUrl } from './server/security.ts';
import type { FormType } from './server/types.ts';

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Baseline security headers (avoid X-Frame-Options so AI Studio preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const analyticsTrackSchema = z.object({
  eventType: z.enum([
    'page_view',
    'program_view',
    'apply_start',
    'apply_submit',
    'contact_submit',
    'payment_submit',
    'certificate_submit',
    'newsletter_submit',
    'copy_account_number',
  ]),
  path: z.string().trim().max(300).default('/'),
  referrer: z.string().trim().max(500).default(''),
  deviceType: z.enum(['desktop', 'tablet', 'mobile']).default('desktop'),
  sessionId: z.string().trim().max(120).default('anonymous'),
  props: z.record(z.string(), z.string()).optional(),
});

const formSubmitSchema = z.object({
  formType: z.enum(['apply', 'contact', 'payment', 'certificate', 'newsletter']),
  subject: z.string().trim().min(1).max(240),
  payload: z.record(z.string(), z.unknown()),
  meta: z
    .object({
      referenceNumber: z.string().trim().max(60).optional(),
      programTitle: z.string().trim().max(180).optional(),
      formFeeNGN: z.number().nonnegative().optional(),
    })
    .optional(),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Please enter your email or admin username.'),
  password: z.string().min(1, 'Please enter your password.'),
});

const updateApplicationSchema = z.object({
  paymentStatus: z.enum(['unpaid', 'pending_verification', 'paid']).optional(),
  approvalStatus: z.enum(['pending', 'approved', 'rejected']).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
  sendApprovalEmail: z.boolean().optional(),
});

const broadcastSchema = z.object({
  audience: z.enum(['all', 'paid', 'unpaid', 'selected']),
  selectedIds: z.array(z.string()).optional(),
  subject: z.string().trim().min(2, 'Please enter a message subject.').max(160),
  message: z.string().trim().min(5, 'Please enter a message body.').max(2000),
  channel: z.string().trim().max(60).optional(),
});

const privyrSettingsSchema = z.object({
  webhookUrl: z.string().trim().max(500),
  authHeaderName: z.string().trim().max(100).default('Authorization'),
  authHeaderValue: z.string().trim().max(500).default(''),
  autoSyncOnSubmit: z.boolean().default(true),
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'pfbci-server', timestamp: new Date().toISOString() });
});

app.post('/api/analytics/track', async (req, res) => {
  const parsed = analyticsTrackSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, message: 'Invalid analytics payload.' });
    return;
  }

  // Never record internal admin routes into public website traffic analytics
  if (parsed.data.path.startsWith('/admin')) {
    res.json({ ok: true, ignored: true });
    return;
  }

  await appendAnalyticsEvent(parsed.data);
  res.json({ ok: true });
});

app.post('/api/forms/submit', async (req, res) => {
  const parsed = formSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, message: 'Invalid form submission.' });
    return;
  }

  const { formType, subject, payload, meta } = parsed.data;
  if (typeof payload._gotcha === 'string' && payload._gotcha.trim().length > 0) {
    res.json({ ok: true, message: 'Submission received.' });
    return;
  }

  const emailRaw = String(payload.email || '').trim().toLowerCase();
  if (!emailRaw || !emailRaw.includes('@')) {
    res.status(400).json({ ok: false, message: 'A valid email address is required.' });
    return;
  }

  const fullName =
    String(payload.fullName || payload.name || '').trim() ||
    (formType === 'newsletter' ? 'Newsletter Subscriber' : 'Website Applicant');
  const phone = String(payload.phone || '').trim();
  const country = String(payload.countryOfResidence || payload.nationality || '').trim();
  const programTitle =
    meta?.programTitle ||
    String(payload.programCompleted || payload.programSlug || payload.subject || '').trim();

  const refNumber =
    meta?.referenceNumber ||
    String(payload.referenceNumber || '').trim() ||
    (formType === 'apply'
      ? `PFBCI-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`
      : undefined);

  const saved = await saveApplicationAndSubmission({
    application:
      formType === 'apply'
        ? {
            referenceNumber: refNumber!,
            fullName,
            email: emailRaw,
            phone,
            whatsappPreferred: Boolean(payload.whatsappPreferred),
            gender: payload.gender === 'Female' ? 'Female' : 'Male',
            dateOfBirth: String(payload.dateOfBirth || ''),
            nationality: String(payload.nationality || 'Nigerian'),
            countryOfResidence: String(payload.countryOfResidence || 'Nigeria'),
            level: String(payload.level || 'diploma'),
            programSlug: String(payload.programSlug || ''),
            programTitle: programTitle || String(payload.programSlug || ''),
            mode: payload.mode === 'on-campus' ? 'on-campus' : 'online',
            preferredStart: String(payload.preferredStart || 'Rolling Admission'),
            formFeeNGN: typeof meta?.formFeeNGN === 'number' ? meta.formFeeNGN : 10000,
            highestQualification: String(payload.highestQualification || ''),
            churchName: String(payload.churchName || ''),
            pastorName: String(payload.pastorName || ''),
            ministerialRole: String(payload.ministerialRole || ''),
            yearsInMinistry: String(payload.yearsInMinistry || ''),
            testimony: String(payload.testimony || ''),
            paymentStatus: 'unpaid',
            approvalStatus: 'pending',
          }
        : undefined,
    submission: {
      formType: formType as FormType,
      fullName,
      email: emailRaw,
      phone,
      subject,
      summary:
        formType === 'apply'
          ? `${programTitle} (${String(payload.mode || 'online')}) · Ref ${refNumber}`
          : formType === 'payment'
            ? `${String(payload.amountPaid || '')} via ${String(payload.bankUsed || '')} · Ref ${String(payload.referenceNumber || '')}`
            : formType === 'contact'
              ? `${String(payload.subject || 'Enquiry')}: ${String(payload.message || '').slice(0, 90)}`
              : formType === 'certificate'
                ? `${String(payload.affiliatedUniversity || '')} · ${String(payload.programCompleted || '')}`
                : `Newsletter subscription (${emailRaw})`,
      payload,
    },
    crmInput: {
      fullName,
      email: emailRaw,
      phone,
      formType: formType as FormType,
      programInterest: programTitle,
      country,
      applicationRef: refNumber,
    },
    paymentMatch:
      formType === 'payment'
        ? {
            referenceNumber: String(payload.referenceNumber || ''),
            email: emailRaw,
            amountPaid: String(payload.amountPaid || ''),
            transferDate: String(payload.transferDate || ''),
            bankUsed: String(payload.bankUsed || ''),
            note: payload.note ? String(payload.note) : undefined,
          }
        : undefined,
  });

  // Track form conversion in server analytics
  const eventMap: Record<FormType, Parameters<typeof appendAnalyticsEvent>[0]['eventType']> = {
    apply: 'apply_submit',
    contact: 'contact_submit',
    payment: 'payment_submit',
    certificate: 'certificate_submit',
    newsletter: 'newsletter_submit',
  };
  await appendAnalyticsEvent({
    eventType: eventMap[formType],
    path: formType === 'apply' ? '/apply' : formType === 'payment' ? '/fees-and-payment' : `/${formType}`,
    referrer: '',
    deviceType: 'desktop',
    sessionId: saved.crmContact.id,
    props: programTitle ? { program: programTitle } : undefined,
  });

  // Fire instant Admin alert email + User Welcome email in parallel with Privyr CRM sync (if configured)
  const [emailStatuses] = await Promise.all([
    sendFormNotificationEmails({
      formType,
      fullName,
      userEmail: emailRaw,
      subjectLine: subject,
      payload,
      referenceNumber: refNumber,
      programTitle,
    }),
    resolvePrivyrSettings().autoSyncOnSubmit && resolvePrivyrSettings().webhookUrl
      ? syncContactToPrivyr(saved.crmContact, 'auto_sync')
      : Promise.resolve(null),
  ]);

  res.json({
    ok: true,
    message:
      'Thank you. Your submission has been received by our Admissions Office and a welcome confirmation has been logged for your email.',
    referenceNumber: refNumber,
    emailStatuses,
  });
});

app.post('/api/admin/login', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rateCheck = checkLoginRateLimit(clientIp);
  if (!rateCheck.allowed) {
    res.status(429).json({
      ok: false,
      message: `Too many failed sign-in attempts. Try again in ${rateCheck.retryAfterSeconds} seconds.`,
    });
    return;
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      message: parsed.error.issues[0]?.message || 'Please enter your username and password.',
    });
    return;
  }

  const check = verifyAdminCredentials(parsed.data.identifier, parsed.data.password);
  if (!check.valid) {
    recordFailedLogin(clientIp);
    res.status(401).json({
      ok: false,
      message: 'Invalid username or password.',
    });
    return;
  }

  clearLoginRateLimit(clientIp);
  const token = signAdminToken(check.username);
  res.json({
    ok: true,
    token,
    user: {
      username: check.username,
      email: 'admissions@pfbci.org.ng',
      role: 'Administrator',
    },
  });
});

app.get('/api/admin/me', requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({
    ok: true,
    user: {
      username: req.adminUser?.sub || 'PFBCI admin',
      email: 'admissions@pfbci.org.ng',
      role: 'Administrator',
    },
  });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const store = readStore();
  const pageViews = store.analyticsEvents.filter((e) => e.eventType === 'page_view');
  const uniqueSessions = new Set(store.analyticsEvents.map((e) => e.sessionId)).size;

  // Daily trend over last 14 days
  const days: { date: string; label: string; pageViews: number; submissions: number }[] = [];
  for (let offset = 13; offset >= 0; offset--) {
    const d = new Date(Date.now() - offset * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    days.push({
      date: iso,
      label,
      pageViews: pageViews.filter((e) => e.createdAt.startsWith(iso)).length,
      submissions: store.submissions.filter((s) => s.createdAt.startsWith(iso)).length,
    });
  }

  // Top visited pages
  const pageCounts = new Map<string, number>();
  for (const pv of pageViews) {
    pageCounts.set(pv.path, (pageCounts.get(pv.path) || 0) + 1);
  }
  const topPages = [...pageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([routePath, views]) => ({ path: routePath, views }));

  // Device breakdown
  const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
  for (const pv of pageViews) {
    deviceCounts[pv.deviceType] += 1;
  }

  // Top viewed / applied programmes
  const programCounts = new Map<string, { slug: string; views: number; applications: number }>();
  for (const ev of store.analyticsEvents) {
    if (ev.eventType === 'program_view' && ev.props?.program) {
      const slug = ev.props.program;
      const cur = programCounts.get(slug) || { slug, views: 0, applications: 0 };
      cur.views += 1;
      programCounts.set(slug, cur);
    }
  }
  for (const appRecord of store.applications) {
    const key = appRecord.programTitle || appRecord.programSlug;
    const cur = programCounts.get(key) || { slug: key, views: 0, applications: 0 };
    cur.applications += 1;
    programCounts.set(key, cur);
  }
  const topPrograms = [...programCounts.values()]
    .sort((a, b) => b.applications * 3 + b.views - (a.applications * 3 + a.views))
    .slice(0, 6);

  // Submission counts by form type
  const formsByType: Record<FormType, number> = {
    apply: 0,
    contact: 0,
    payment: 0,
    certificate: 0,
    newsletter: 0,
  };
  for (const sub of store.submissions) {
    formsByType[sub.formType] += 1;
  }

  const paidApps = store.applications.filter((a) => a.paymentStatus === 'paid');
  const pendingReviewApps = store.applications.filter((a) => a.approvalStatus === 'pending');
  const approvedApps = store.applications.filter((a) => a.approvalStatus === 'approved');
  const totalFeeCollectedNGN = paidApps.reduce((sum, a) => sum + (a.formFeeNGN || 0), 0);

  const applyStarts = store.analyticsEvents.filter((e) => e.eventType === 'apply_start').length;
  const copyBankCount = store.analyticsEvents.filter((e) => e.eventType === 'copy_account_number').length;

  res.json({
    ok: true,
    metrics: {
      totalPageViews: pageViews.length,
      uniqueVisitors: uniqueSessions,
      totalApplications: store.applications.length,
      pendingApprovals: pendingReviewApps.length,
      approvedApplications: approvedApps.length,
      paidApplications: paidApps.length,
      unpaidApplications: store.applications.length - paidApps.length,
      totalCrmContacts: store.crmContacts.length,
      paidCrmContacts: store.crmContacts.filter((c) => c.paymentStatus === 'paid').length,
      unpaidCrmContacts: store.crmContacts.filter((c) => c.paymentStatus === 'unpaid').length,
      totalSubmissions: store.submissions.length,
      totalEmailsLogged: store.emailLogs.length,
      totalFeeCollectedNGN,
      applyStarts,
      copyBankCount,
    },
    dailySeries: days,
    topPages,
    deviceCounts,
    topPrograms,
    formsByType,
    recentSubmissions: store.submissions.slice(0, 8),
    recentEmails: store.emailLogs.slice(0, 6),
    privyrConfigured: Boolean(resolvePrivyrSettings().webhookUrl),
    emailProvider: getEmailProviderStatus(),
  });
});

app.get('/api/admin/applications', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({ ok: true, applications: store.applications });
});

app.patch('/api/admin/applications/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const parsed = updateApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, message: 'Invalid application update payload.' });
    return;
  }

  const targetId = String(req.params.id);
  const { paymentStatus, approvalStatus, adminNotes, sendApprovalEmail } = parsed.data;
  const now = new Date().toISOString();

  const updated = await mutateStore((store) => {
    const appRecord = store.applications.find((a) => a.id === targetId);
    if (!appRecord) return null;

    if (paymentStatus) appRecord.paymentStatus = paymentStatus;
    if (approvalStatus) {
      appRecord.approvalStatus = approvalStatus;
      if (approvalStatus === 'approved') {
        appRecord.approvedAt = now;
        appRecord.approvedBy = req.adminUser?.sub || 'PFBCI admin';
        // Approving a paid applicant ensures paymentStatus reflects paid unless explicitly unpaid
        if (!paymentStatus && appRecord.paymentStatus === 'pending_verification') {
          appRecord.paymentStatus = 'paid';
        }
      }
    }
    if (typeof adminNotes === 'string') {
      appRecord.adminNotes = adminNotes;
    }
    appRecord.updatedAt = now;

    // Sync payment & approval status with the CRM contact record
    const crmContact = store.crmContacts.find(
      (c) => c.email.toLowerCase() === appRecord.email.toLowerCase(),
    );
    if (crmContact) {
      crmContact.paymentStatus = appRecord.paymentStatus === 'paid' ? 'paid' : 'unpaid';
      crmContact.approvalStatus = appRecord.approvalStatus;
      crmContact.updatedAt = now;
    }

    return appRecord;
  });

  if (!updated) {
    res.status(404).json({ ok: false, message: 'Application not found.' });
    return;
  }

  let approvalEmailStatus: string | null = null;
  if (approvalStatus === 'approved' && sendApprovalEmail !== false) {
    approvalEmailStatus = await sendApprovalConfirmationEmail({
      fullName: updated.fullName,
      email: updated.email,
      referenceNumber: updated.referenceNumber,
      programTitle: updated.programTitle,
      mode: updated.mode === 'online' ? 'Online Study' : 'On-Campus (Lagos)',
    });
  }

  res.json({
    ok: true,
    application: updated,
    approvalEmailStatus,
  });
});

app.get('/api/admin/crm', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({
    ok: true,
    contacts: store.crmContacts,
    privyrLogs: store.privyrLogs,
    privyrConfigured: Boolean(resolvePrivyrSettings().webhookUrl),
  });
});

app.post('/api/admin/crm/:id/sync-privyr', requireAdmin, async (req, res) => {
  const store = readStore();
  const contact = store.crmContacts.find((c) => c.id === String(req.params.id));
  if (!contact) {
    res.status(404).json({ ok: false, message: 'CRM contact not found.' });
    return;
  }

  const log = await syncContactToPrivyr(contact, 'manual_sync');
  res.json({ ok: log.ok, log });
});

app.post('/api/admin/privyr/broadcast', requireAdmin, async (req, res) => {
  const parsed = broadcastSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      message: parsed.error.issues[0]?.message || 'Please complete broadcast fields.',
    });
    return;
  }

  const result = await broadcastViaPrivyr(parsed.data);
  res.json({
    ok: result.log.ok,
    ...result,
  });
});

app.get('/api/admin/submissions', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({ ok: true, submissions: store.submissions });
});

app.get('/api/admin/emails', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({
    ok: true,
    emails: store.emailLogs,
    providerStatus: getEmailProviderStatus(),
  });
});

app.post('/api/admin/emails/test', requireAdmin, async (req, res) => {
  const to = typeof req.body?.to === 'string' ? req.body.to.trim() : undefined;
  const result = await sendTestAdminEmail(to);
  res.json({ ok: result.status !== 'failed', result });
});

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  const resolved = resolvePrivyrSettings();
  const store = readStore();
  res.json({
    ok: true,
    privyr: {
      webhookUrl: store.privyrConfig.webhookUrl,
      envOverrideActive: Boolean(process.env.PRIVYR_WEBHOOK_URL?.trim()),
      effectiveConfigured: Boolean(resolved.webhookUrl),
      authHeaderName: store.privyrConfig.authHeaderName,
      hasAuthHeaderValue: Boolean(store.privyrConfig.authHeaderValue),
      autoSyncOnSubmit: store.privyrConfig.autoSyncOnSubmit,
      updatedAt: store.privyrConfig.updatedAt,
    },
    emailProvider: getEmailProviderStatus(),
  });
});

app.put('/api/admin/settings/privyr', requireAdmin, async (req, res) => {
  const parsed = privyrSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, message: 'Invalid Privyr webhook settings.' });
    return;
  }

  if (parsed.data.webhookUrl) {
    const check = validateSafeWebhookUrl(parsed.data.webhookUrl);
    if (!check.ok) {
      res.status(400).json({ ok: false, message: check.reason });
      return;
    }
  }

  const current = readStore().privyrConfig;
  const updated = await updatePrivyrConfig({
    webhookUrl: parsed.data.webhookUrl,
    authHeaderName: parsed.data.authHeaderName || 'Authorization',
    authHeaderValue:
      parsed.data.authHeaderValue === '' && current.authHeaderValue
        ? current.authHeaderValue
        : parsed.data.authHeaderValue,
    autoSyncOnSubmit: parsed.data.autoSyncOnSubmit,
  });

  res.json({
    ok: true,
    privyr: {
      webhookUrl: updated.webhookUrl,
      authHeaderName: updated.authHeaderName,
      hasAuthHeaderValue: Boolean(updated.authHeaderValue),
      autoSyncOnSubmit: updated.autoSyncOnSubmit,
      updatedAt: updated.updatedAt,
    },
  });
});

app.post('/api/admin/settings/privyr/test', requireAdmin, async (_req, res) => {
  const log = await testPrivyrWebhook();
  res.json({ ok: log.ok, log });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PFBCI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PFBCI server:', err);
  process.exit(1);
});
