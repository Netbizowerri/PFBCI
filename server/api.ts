import 'dotenv/config';
import crypto from 'node:crypto';
import express, {
  type ErrorRequestHandler,
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { z } from 'zod';
import {
  appendAnalyticsEvent,
  getCrmContact,
  getPrivyrConfig,
  readStore,
  saveApplicationAndSubmission,
  updateApplicationRecord,
  updatePrivyrConfig,
} from './store.ts';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin,
  requireAdmin,
  signAdminToken,
  type AuthenticatedRequest,
} from './auth.ts';
import { verifyAdminLogin } from './appwrite.ts';
import {
  getEmailProviderStatus,
  sendApprovalConfirmationEmail,
  sendFormNotificationEmails,
  sendTestAdminEmail,
} from './email.ts';
import {
  broadcastViaPrivyr,
  resolvePrivyrSettings,
  syncContactToPrivyr,
  testPrivyrWebhook,
} from './privyr.ts';
import { createRateLimiter, validateSafeWebhookUrl } from './security.ts';
import type { FormType } from './types.ts';

/**
 * Express 4 does not forward rejected promises to the error middleware, so every
 * async route must be wrapped. Without this an Appwrite/network failure leaves the
 * request hanging until the platform times it out.
 */
function asyncHandler<R extends Request = Request>(
  handler: (req: R, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req as R, res, next)).catch(next);
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  identifier: z.string().trim().min(1, 'Please enter your admin email.'),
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

const testEmailSchema = z.object({
  // An empty input falls back to the configured admin alert address.
  to: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().email('Please enter a valid recipient email address.').optional(),
  ),
});

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Baseline security headers (X-Frame-Options intentionally omitted to allow preview embedding)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const publicFormLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 25 });
  const analyticsLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 150 });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'pfbci-server', timestamp: new Date().toISOString() });
  });

  app.post(
    '/api/analytics/track',
    asyncHandler(async (req, res) => {
      const clientIp = req.ip || 'unknown';
      const limit = analyticsLimiter.check(clientIp);
      if (!limit.allowed) {
        res.status(429).json({ ok: false, message: 'Too many analytics events. Please slow down.' });
        return;
      }

      const parsed = analyticsTrackSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, message: 'Invalid analytics payload.' });
        return;
      }

      if (parsed.data.path.startsWith('/admin')) {
        res.json({ ok: true, ignored: true });
        return;
      }

      // Analytics must never break a visitor's session, so failures are logged, not surfaced.
      await appendAnalyticsEvent(parsed.data).catch((err) => {
        console.error('Analytics append failed:', err instanceof Error ? err.message : err);
      });
      res.json({ ok: true });
    }),
  );

  app.post(
    '/api/forms/submit',
    asyncHandler(async (req, res) => {
      const clientIp = req.ip || 'unknown';
      const limit = publicFormLimiter.check(clientIp);
      if (!limit.allowed) {
        res.status(429).json({
          ok: false,
          message: `Too many submissions. Please try again in ${limit.retryAfterSeconds} seconds.`,
        });
        return;
      }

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
      if (!EMAIL_PATTERN.test(emailRaw)) {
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
          ? `PFBCI-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomInt(1000, 10000)}`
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
      }).catch((err) => {
        console.error('Form analytics append failed:', err instanceof Error ? err.message : err);
      });

      // Notifications are best-effort: a mail/CRM outage must not lose a saved submission.
      const privyrSettings = await resolvePrivyrSettings().catch((err) => {
        console.error('Privyr settings unavailable:', err instanceof Error ? err.message : err);
        return {
          webhookUrl: '',
          authHeaderName: 'Authorization',
          authHeaderValue: '',
          autoSyncOnSubmit: false,
          source: 'dashboard' as const,
        };
      });

      const [emailStatuses] = await Promise.all([
        sendFormNotificationEmails({
          formType,
          fullName,
          userEmail: emailRaw,
          subjectLine: subject,
          payload,
          referenceNumber: refNumber,
          programTitle,
        }).catch((err) => {
          console.error('Form notification email failed:', err instanceof Error ? err.message : err);
          return { adminStatus: 'failed' as const, welcomeStatus: 'failed' as const };
        }),
        privyrSettings.autoSyncOnSubmit && privyrSettings.webhookUrl
          ? syncContactToPrivyr(saved.crmContact, 'auto_sync').catch((err) => {
              console.error('Privyr auto-sync failed:', err instanceof Error ? err.message : err);
              return null;
            })
          : Promise.resolve(null),
      ]);

      res.json({
        ok: true,
        message:
          'Thank you. Your submission has been received by our Admissions Office and a welcome confirmation has been logged for your email.',
        referenceNumber: refNumber,
        emailStatuses,
      });
    }),
  );

  app.post(
    '/api/admin/login',
    asyncHandler(async (req, res) => {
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
          message: parsed.error.issues[0]?.message || 'Please enter your email and password.',
        });
        return;
      }

      const check = await verifyAdminLogin(parsed.data.identifier, parsed.data.password);
      if (!check.valid) {
        recordFailedLogin(clientIp);
        const status = check.error === 'forbidden' ? 403 : check.error === 'unavailable' ? 503 : 401;
        const message =
          check.error === 'forbidden'
            ? 'This account is not authorised for admin access.'
            : check.error === 'unavailable'
              ? check.message || 'Unable to verify credentials right now. Please try again.'
              : 'Invalid email or password.';
        res.status(status).json({ ok: false, message });
        return;
      }

      clearLoginRateLimit(clientIp);
      const token = signAdminToken(check.user);
      res.json({
        ok: true,
        token,
        user: {
          username: check.user.name || check.user.email,
          email: check.user.email,
          role: 'Administrator',
        },
      });
    }),
  );

  app.get('/api/admin/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({
      ok: true,
      user: {
        username: req.adminUser?.name || req.adminUser?.email || 'PFBCI admin',
        email: req.adminUser?.email || '',
        role: 'Administrator',
      },
    });
  });

  app.get(
    '/api/admin/overview',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const store = await readStore();
      const pageViews = store.analyticsEvents.filter((e) => e.eventType === 'page_view');
      const uniqueSessions = new Set(store.analyticsEvents.map((e) => e.sessionId)).size;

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

      const pageCounts = new Map<string, number>();
      for (const pv of pageViews) {
        pageCounts.set(pv.path, (pageCounts.get(pv.path) || 0) + 1);
      }
      const topPages = [...pageCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([routePath, views]) => ({ path: routePath, views }));

      const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
      for (const pv of pageViews) {
        if (pv.deviceType in deviceCounts) {
          deviceCounts[pv.deviceType] += 1;
        }
      }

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
        if (!key) continue;
        const cur = programCounts.get(key) || { slug: key, views: 0, applications: 0 };
        cur.applications += 1;
        programCounts.set(key, cur);
      }
      const topPrograms = [...programCounts.values()]
        .sort((a, b) => b.applications * 3 + b.views - (a.applications * 3 + a.views))
        .slice(0, 6);

      const formsByType: Record<FormType, number> = {
        apply: 0,
        contact: 0,
        payment: 0,
        certificate: 0,
        newsletter: 0,
      };
      for (const sub of store.submissions) {
        if (sub.formType in formsByType) {
          formsByType[sub.formType] += 1;
        }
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
        privyrConfigured: Boolean((await resolvePrivyrSettings()).webhookUrl),
        emailProvider: getEmailProviderStatus(),
      });
    }),
  );

  app.get(
    '/api/admin/applications',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const store = await readStore();
      res.json({ ok: true, applications: store.applications });
    }),
  );

  app.patch(
    '/api/admin/applications/:id',
    requireAdmin,
    asyncHandler<AuthenticatedRequest>(async (req, res) => {
      const parsed = updateApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, message: 'Invalid application update payload.' });
        return;
      }

      const targetId = String(req.params.id);
      const { paymentStatus, approvalStatus, adminNotes, sendApprovalEmail } = parsed.data;
      const now = new Date().toISOString();

      const updated = await updateApplicationRecord(targetId, (appRecord) => {
        if (paymentStatus) appRecord.paymentStatus = paymentStatus;
        if (approvalStatus) {
          appRecord.approvalStatus = approvalStatus;
          if (approvalStatus === 'approved') {
            appRecord.approvedAt = now;
            appRecord.approvedBy = req.adminUser?.name || req.adminUser?.email || 'PFBCI admin';
            if (!paymentStatus && appRecord.paymentStatus === 'pending_verification') {
              appRecord.paymentStatus = 'paid';
            }
          }
        }
        if (typeof adminNotes === 'string') {
          appRecord.adminNotes = adminNotes;
        }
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
        }).catch((err) => {
          console.error('Approval email failed:', err instanceof Error ? err.message : err);
          return 'failed' as const;
        });
      }

      res.json({
        ok: true,
        application: updated,
        approvalEmailStatus,
      });
    }),
  );

  app.get(
    '/api/admin/crm',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const store = await readStore();
      res.json({
        ok: true,
        contacts: store.crmContacts,
        privyrLogs: store.privyrLogs,
        privyrConfigured: Boolean((await resolvePrivyrSettings()).webhookUrl),
      });
    }),
  );

  app.post(
    '/api/admin/crm/:id/sync-privyr',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const contact = await getCrmContact(String(req.params.id));
      if (!contact) {
        res.status(404).json({ ok: false, message: 'CRM contact not found.' });
        return;
      }

      const log = await syncContactToPrivyr(contact, 'manual_sync');
      res.json({ ok: log.ok, log });
    }),
  );

  app.post(
    '/api/admin/privyr/broadcast',
    requireAdmin,
    asyncHandler(async (req, res) => {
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
    }),
  );

  app.get(
    '/api/admin/submissions',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const store = await readStore();
      res.json({ ok: true, submissions: store.submissions });
    }),
  );

  app.get(
    '/api/admin/emails',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const store = await readStore();
      res.json({
        ok: true,
        emails: store.emailLogs,
        providerStatus: getEmailProviderStatus(),
      });
    }),
  );

  app.post(
    '/api/admin/emails/test',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = testEmailSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          message: parsed.error.issues[0]?.message || 'Invalid test email recipient.',
        });
        return;
      }

      const result = await sendTestAdminEmail(parsed.data.to);
      res.json({ ok: result.status !== 'failed', result });
    }),
  );

  app.get(
    '/api/admin/settings',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const resolved = await resolvePrivyrSettings();
      const privyrConfig = await getPrivyrConfig();
      res.json({
        ok: true,
        privyr: {
          webhookUrl: privyrConfig.webhookUrl,
          envOverrideActive: Boolean(process.env.PRIVYR_WEBHOOK_URL?.trim()),
          effectiveConfigured: Boolean(resolved.webhookUrl),
          authHeaderName: privyrConfig.authHeaderName,
          hasAuthHeaderValue: Boolean(privyrConfig.authHeaderValue),
          autoSyncOnSubmit: privyrConfig.autoSyncOnSubmit,
          updatedAt: privyrConfig.updatedAt,
        },
        emailProvider: getEmailProviderStatus(),
      });
    }),
  );

  app.put(
    '/api/admin/settings/privyr',
    requireAdmin,
    asyncHandler(async (req, res) => {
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

      const current = await getPrivyrConfig();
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
    }),
  );

  app.post(
    '/api/admin/settings/privyr/test',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const log = await testPrivyrWebhook();
      res.json({ ok: log.ok, log });
    }),
  );

  // Malformed JSON bodies and any unexpected error resolve to JSON instead of an HTML stack trace.
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ ok: false, message: 'Invalid JSON body.' });
      return;
    }

    console.error('Unhandled API error:', err instanceof Error ? err.stack || err.message : err);
    if (res.headersSent) return;
    res.status(500).json({ ok: false, message: 'Something went wrong. Please try again.' });
  };
  app.use(errorHandler);

  return app;
}
