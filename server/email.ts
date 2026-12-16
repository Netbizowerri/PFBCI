import nodemailer from 'nodemailer';
import { addEmailLogs } from './store.ts';
import { escapeHtml } from './security.ts';
import type { EmailLogRecord, FormType } from './types.ts';

const ADMIN_EMAIL = (process.env.ADMIN_ALERT_EMAIL || 'admissions@pfbci.org.ng').trim();
const FROM_EMAIL = (
  process.env.SMTP_FROM ||
  process.env.RESEND_FROM ||
  'Pillars of Fire Bible College International <admissions@pfbci.org.ng>'
).trim();
const SITE_URL = (process.env.VITE_SITE_URL || 'https://pfbci.org.ng').replace(/\/$/, '');

export function getEmailProviderStatus(): {
  configured: boolean;
  provider: 'smtp' | 'resend' | 'none';
  adminAlertEmail: string;
  fromAddress: string;
} {
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
  if (hasSmtp) {
    return {
      configured: true,
      provider: 'smtp',
      adminAlertEmail: ADMIN_EMAIL,
      fromAddress: FROM_EMAIL,
    };
  }
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  if (hasResend) {
    return {
      configured: true,
      provider: 'resend',
      adminAlertEmail: ADMIN_EMAIL,
      fromAddress: FROM_EMAIL,
    };
  }
  return {
    configured: false,
    provider: 'none',
    adminAlertEmail: ADMIN_EMAIL,
    fromAddress: FROM_EMAIL,
  };
}

interface OutgoingEmail {
  direction: EmailLogRecord['direction'];
  formType: EmailLogRecord['formType'];
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

async function deliverSingleEmail(mail: OutgoingEmail): Promise<Omit<EmailLogRecord, 'id' | 'createdAt'>> {
  const providerStatus = getEmailProviderStatus();
  const preview = mail.text.replace(/\s+/g, ' ').trim().slice(0, 220);

  if (providerStatus.provider === 'smtp') {
    try {
      const port = Number.parseInt(process.env.SMTP_PORT || '465', 10);
      const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER!.trim(),
          pass: process.env.SMTP_PASS!.trim(),
        },
      });
      await transporter.sendMail({
        from: FROM_EMAIL,
        to: mail.to,
        replyTo: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      });
      return {
        direction: mail.direction,
        to: mail.to,
        from: FROM_EMAIL,
        subject: mail.subject,
        bodyPreview: preview,
        formType: mail.formType,
        provider: 'smtp',
        status: 'sent',
      };
    } catch (err) {
      return {
        direction: mail.direction,
        to: mail.to,
        from: FROM_EMAIL,
        subject: mail.subject,
        bodyPreview: preview,
        formType: mail.formType,
        provider: 'smtp',
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'SMTP delivery failed.',
      };
    }
  }

  if (providerStatus.provider === 'resend') {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [mail.to],
          reply_to: mail.replyTo,
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
        }),
      });
      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        return {
          direction: mail.direction,
          to: mail.to,
          from: FROM_EMAIL,
          subject: mail.subject,
          bodyPreview: preview,
          formType: mail.formType,
          provider: 'resend',
          status: 'failed',
          errorMessage: `Resend HTTP ${response.status}: ${errBody.slice(0, 140)}`,
        };
      }
      return {
        direction: mail.direction,
        to: mail.to,
        from: FROM_EMAIL,
        subject: mail.subject,
        bodyPreview: preview,
        formType: mail.formType,
        provider: 'resend',
        status: 'sent',
      };
    } catch (err) {
      return {
        direction: mail.direction,
        to: mail.to,
        from: FROM_EMAIL,
        subject: mail.subject,
        bodyPreview: preview,
        formType: mail.formType,
        provider: 'resend',
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Resend request error.',
      };
    }
  }

  // Fallback when SMTP/Resend env vars are not yet configured: record full email in outbox log
  return {
    direction: mail.direction,
    to: mail.to,
    from: FROM_EMAIL,
    subject: mail.subject,
    bodyPreview: preview,
    formType: mail.formType,
    provider: 'outbox_log',
    status: 'logged',
    errorMessage: 'Saved in Admin Email Log. Set SMTP_* or RESEND_API_KEY in environment secrets for live inbox sending.',
  };
}

function buildFormFieldsHtml(payload: Record<string, unknown>): string {
  const rows = Object.entries(payload)
    .filter(([key]) => key !== '_gotcha')
    .map(
      ([key, value]) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#1e293b;width:190px;vertical-align:top;">${escapeHtml(key)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#334155;">${escapeHtml(
            typeof value === 'object' ? JSON.stringify(value) : String(value ?? ''),
          )}</td>
        </tr>`,
    )
    .join('');

  return `<table style="width:100%;border-collapse:collapse;font-size:14px;background:#ffffff;border:1px solid #cbd5e1;">${rows}</table>`;
}

function wrapBrandedEmail(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f4f8ff;font-family:Poppins,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dbeafe;border-radius:10px;overflow:hidden;">
      <div style="background:#0c1f4d;padding:20px 24px;color:#ffffff;">
        <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#93c5fd;font-weight:700;">Pillars of Fire Bible College International</p>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#ffffff;">${escapeHtml(title)}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.65;color:#334155;">
        ${bodyHtml}
      </div>
      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 24px;font-size:12px;color:#64748b;">
        PFBCI Lagos · No. 4, Joseph Udeh Street, Obajimi, Isuti Road, Egan Igando, Lagos ·
        <a href="${escapeHtml(SITE_URL)}" style="color:#1d4ed8;">pfbci.org.ng</a> ·
        <a href="mailto:${escapeHtml(ADMIN_EMAIL)}" style="color:#1d4ed8;">${escapeHtml(ADMIN_EMAIL)}</a>
      </div>
    </div>
  </body>
</html>`;
}

function getWelcomeCopy(formType: FormType, fullName: string, extra?: { referenceNumber?: string; programTitle?: string }) {
  const safeName = fullName.trim() || 'Beloved Friend';
  if (formType === 'apply') {
    const refText = extra?.referenceNumber ? ` (Reference: ${extra.referenceNumber})` : '';
    const progText = extra?.programTitle ? ` for ${extra.programTitle}` : '';
    return {
      subject: `Welcome to Pillars of Fire Bible College International${refText}`,
      heading: 'Welcome to Pillars of Fire Bible College International',
      text: `Dear ${safeName}, thank you for submitting your online application${progText}${refText}. Our Admissions Office has received your details. To complete verification, kindly forward your passport photograph and prior certificates to ${ADMIN_EMAIL} or pay your application fee via Providus Bank (9639902316) and submit payment confirmation at ${SITE_URL}/fees-and-payment.`,
      htmlBody: `
        <p>Dear <strong>${escapeHtml(safeName)}</strong>,</p>
        <p>Grace and peace to you in Jesus’ name! We warmly welcome you to <strong>Pillars of Fire Bible College International (PFBCI)</strong>.</p>
        <p>We have received your application${escapeHtml(progText)}${
          extra?.referenceNumber
            ? ` with Application Reference Number <strong>${escapeHtml(extra.referenceNumber)}</strong>`
            : ''
        }.</p>
        <p><strong>Next Steps:</strong></p>
        <ul>
          <li>Email your passport photograph and prior academic certificates to <a href="mailto:${escapeHtml(ADMIN_EMAIL)}">${escapeHtml(ADMIN_EMAIL)}</a> quoting your reference number.</li>
          <li>Settle your application form fee into <strong>Providus Bank Plc — 9639902316</strong> and confirm your transfer at <a href="${escapeHtml(SITE_URL)}/fees-and-payment">${escapeHtml(SITE_URL)}/fees-and-payment</a>.</li>
        </ul>
        <p>Once your transfer is confirmed, our Admissions team will approve your enrolment and send orientation details.</p>
        <p>Warm regards,<br/><strong>Admissions &amp; Administration Office</strong><br/>Pillars of Fire Bible College International</p>
      `,
    };
  }

  if (formType === 'payment') {
    return {
      subject: 'PFBCI Payment Confirmation Received — Thank You',
      heading: 'Payment Notification Received',
      text: `Dear ${safeName}, thank you for notifying PFBCI of your bank transfer. Our Bursary & Admissions Office is reconciling your payment and will update your application approval status shortly.`,
      htmlBody: `
        <p>Dear <strong>${escapeHtml(safeName)}</strong>,</p>
        <p>Welcome to <strong>Pillars of Fire Bible College International (PFBCI)</strong>. We have received your bank transfer confirmation details.</p>
        <p>Our Bursary and Admissions Office will reconcile your transfer against our Providus Bank statement and confirm your approval directly by email.</p>
        <p>If you need urgent assistance, reply to <a href="mailto:${escapeHtml(ADMIN_EMAIL)}">${escapeHtml(ADMIN_EMAIL)}</a> or reach us on WhatsApp at +234 803 637 2313.</p>
        <p>Blessings,<br/><strong>PFBCI Accounts &amp; Admissions</strong></p>
      `,
    };
  }

  if (formType === 'certificate') {
    return {
      subject: 'Welcome — PFBCI Affiliated Certificate Request Received',
      heading: 'Certificate Request Received',
      text: `Dear ${safeName}, thank you for reaching out to Pillars of Fire Bible College International. Your affiliated university certificate request has been received by the Registrar.`,
      htmlBody: `
        <p>Dear <strong>${escapeHtml(safeName)}</strong>,</p>
        <p>Thank you for contacting <strong>Pillars of Fire Bible College International</strong>. Our Registrar has received your affiliated certificate request and will verify your graduation record shortly.</p>
        <p>You will receive processing and courier instructions via this email address.</p>
        <p>Warm regards,<br/><strong>Office of the Registrar, PFBCI</strong></p>
      `,
    };
  }

  if (formType === 'newsletter') {
    return {
      subject: 'Welcome to Pillars of Fire Bible College International Updates',
      heading: 'Welcome to PFBCI Admissions Updates',
      text: `Thank you for subscribing to Pillars of Fire Bible College International updates! You will receive intake announcements, seminar notices, and ministry training updates from admissions@pfbci.org.ng.`,
      htmlBody: `
        <p>Greetings in Christ,</p>
        <p>Welcome to the <strong>Pillars of Fire Bible College International (PFBCI)</strong> mailing list! We are delighted to connect with you.</p>
        <p>You will receive upcoming cohort dates, programme announcements, and convocation updates directly from our Admissions Office.</p>
        <p>Explore our accredited Diploma to PhD programmes anytime at <a href="${escapeHtml(SITE_URL)}/programs">${escapeHtml(SITE_URL)}/programs</a>.</p>
        <p>Warm regards,<br/><strong>PFBCI Admissions Office</strong></p>
      `,
    };
  }

  return {
    subject: 'Welcome to Pillars of Fire Bible College International — Enquiry Received',
    heading: 'Thank You for Contacting PFBCI',
    text: `Dear ${safeName}, welcome to Pillars of Fire Bible College International! We have received your enquiry and an Admissions advisor will reply shortly.`,
    htmlBody: `
      <p>Dear <strong>${escapeHtml(safeName)}</strong>,</p>
      <p>Warm Christian greetings and welcome to <strong>Pillars of Fire Bible College International (PFBCI)</strong>!</p>
      <p>Thank you for reaching out to our Admissions &amp; Administration Office. A team member has received your message and will respond promptly.</p>
      <p>In the meantime, feel free to explore our accredited online and Lagos on-campus programmes at <a href="${escapeHtml(SITE_URL)}/programs">${escapeHtml(SITE_URL)}/programs</a>.</p>
      <p>Blessings,<br/><strong>Admissions Office · PFBCI</strong></p>
    `,
  };
}

export async function sendFormNotificationEmails(params: {
  formType: FormType;
  fullName: string;
  userEmail: string;
  subjectLine: string;
  payload: Record<string, unknown>;
  referenceNumber?: string;
  programTitle?: string;
}): Promise<{ adminStatus: EmailLogRecord['status']; welcomeStatus: EmailLogRecord['status'] }> {
  const adminHtml = wrapBrandedEmail(
    `New Website ${params.formType.toUpperCase()} Submission`,
    `
      <p>A visitor just submitted the <strong>${escapeHtml(params.formType)}</strong> form on <strong>pfbci.org.ng</strong>.</p>
      <p><strong>Submitted by:</strong> ${escapeHtml(params.fullName)} (${escapeHtml(params.userEmail)})</p>
      ${buildFormFieldsHtml(params.payload)}
      <p style="margin-top:16px;font-size:13px;color:#475569;">Sign in to your PFBCI Admin Dashboard to review, approve payment, or message this user via Privyr.</p>
    `,
  );

  const adminText = `New ${params.formType} submission from ${params.fullName} (${params.userEmail}): ${JSON.stringify(params.payload)}`;
  const welcomeCopy = getWelcomeCopy(params.formType, params.fullName, {
    referenceNumber: params.referenceNumber,
    programTitle: params.programTitle,
  });

  const [adminResult, welcomeResult] = await Promise.all([
    deliverSingleEmail({
      direction: 'admin_alert',
      formType: params.formType,
      to: ADMIN_EMAIL,
      replyTo: params.userEmail,
      subject: `[PFBCI Alert] ${params.subjectLine}`,
      text: adminText,
      html: adminHtml,
    }),
    deliverSingleEmail({
      direction: 'user_welcome',
      formType: params.formType,
      to: params.userEmail,
      replyTo: ADMIN_EMAIL,
      subject: welcomeCopy.subject,
      text: welcomeCopy.text,
      html: wrapBrandedEmail(welcomeCopy.heading, welcomeCopy.htmlBody),
    }),
  ]);

  await addEmailLogs([adminResult, welcomeResult]);

  return {
    adminStatus: adminResult.status,
    welcomeStatus: welcomeResult.status,
  };
}

export async function sendApprovalConfirmationEmail(params: {
  fullName: string;
  email: string;
  referenceNumber: string;
  programTitle: string;
  mode: string;
}): Promise<EmailLogRecord['status']> {
  const result = await deliverSingleEmail({
    direction: 'approval_notice',
    formType: 'approval',
    to: params.email,
    replyTo: ADMIN_EMAIL,
    subject: `Admission Approved — ${params.programTitle} (${params.referenceNumber})`,
    text: `Congratulations ${params.fullName}! Your payment and application (${params.referenceNumber}) for ${params.programTitle} (${params.mode}) at Pillars of Fire Bible College International have been officially approved.`,
    html: wrapBrandedEmail(
      'Application & Payment Officially Approved',
      `
        <p>Dear <strong>${escapeHtml(params.fullName)}</strong>,</p>
        <p>Congratulations! Your payment has been verified and your application to <strong>Pillars of Fire Bible College International</strong> has been <strong>officially approved</strong>.</p>
        <p><strong>Programme:</strong> ${escapeHtml(params.programTitle)}<br/>
        <strong>Study Mode:</strong> ${escapeHtml(params.mode)}<br/>
        <strong>Reference Number:</strong> ${escapeHtml(params.referenceNumber)}</p>
        <p>Our Admissions Office will share your cohort orientation schedule and lecture onboarding materials shortly.</p>
        <p>Welcome to the PFBCI family!<br/><strong>Admissions &amp; Administration Office</strong></p>
      `,
    ),
  });

  await addEmailLogs([result]);
  return result.status;
}

export async function sendTestAdminEmail(recipient?: string): Promise<Omit<EmailLogRecord, 'id' | 'createdAt'>> {
  const target = recipient?.trim() || ADMIN_EMAIL;
  const result = await deliverSingleEmail({
    direction: 'test_email',
    formType: 'system',
    to: target,
    replyTo: ADMIN_EMAIL,
    subject: 'PFBCI Admin Dashboard — Email Delivery Test',
    text: `This is a test email from the Pillars of Fire Bible College International Admin Dashboard (${SITE_URL}).`,
    html: wrapBrandedEmail(
      'Email Delivery Verification',
      `<p>This test email confirms your PFBCI Admin Dashboard email notification pipeline is active for <strong>${escapeHtml(target)}</strong>.</p>`,
    ),
  });
  await addEmailLogs([result]);
  return result;
}
