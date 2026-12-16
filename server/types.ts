export type FormType = 'apply' | 'contact' | 'payment' | 'certificate' | 'newsletter';

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface AnalyticsEvent {
  id: string;
  eventType:
    | 'page_view'
    | 'program_view'
    | 'apply_start'
    | 'apply_submit'
    | 'contact_submit'
    | 'payment_submit'
    | 'certificate_submit'
    | 'newsletter_submit'
    | 'copy_account_number';
  path: string;
  referrer: string;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  sessionId: string;
  props?: Record<string, string>;
  createdAt: string;
}

export interface ApplicationRecord {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone: string;
  whatsappPreferred: boolean;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  level: string;
  programSlug: string;
  programTitle: string;
  mode: 'online' | 'on-campus';
  preferredStart: string;
  formFeeNGN: number;
  highestQualification: string;
  churchName: string;
  pastorName: string;
  ministerialRole: string;
  yearsInMinistry: string;
  testimony: string;
  paymentStatus: PaymentStatus;
  approvalStatus: ApprovalStatus;
  amountPaid?: string;
  transferDate?: string;
  bankUsed?: string;
  paymentNote?: string;
  adminNotes?: string;
  approvedAt?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmContact {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  sourceForms: FormType[];
  latestFormType: FormType;
  programInterest: string;
  country: string;
  paymentStatus: 'paid' | 'unpaid';
  approvalStatus: ApprovalStatus | 'lead';
  applicationRef?: string;
  privyrSyncStatus: 'synced' | 'failed' | 'not_configured';
  privyrLastSyncedAt?: string;
  lastMessageSentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormSubmissionRecord {
  id: string;
  formType: FormType;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  summary: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface EmailLogRecord {
  id: string;
  direction: 'admin_alert' | 'user_welcome' | 'approval_notice' | 'test_email';
  to: string;
  from: string;
  subject: string;
  bodyPreview: string;
  formType: FormType | 'approval' | 'system';
  provider: 'smtp' | 'resend' | 'outbox_log';
  status: 'sent' | 'logged' | 'failed';
  errorMessage?: string;
  createdAt: string;
}

export interface PrivyrConfig {
  webhookUrl: string;
  authHeaderName: string;
  authHeaderValue: string;
  autoSyncOnSubmit: boolean;
  updatedAt: string;
}

export interface PrivyrLogRecord {
  id: string;
  action: 'auto_sync' | 'manual_sync' | 'broadcast' | 'test';
  audience: string;
  recipientCount: number;
  subject: string;
  messagePreview: string;
  statusCode: number | null;
  ok: boolean;
  responsePreview: string;
  createdAt: string;
}

export interface StoreData {
  analyticsEvents: AnalyticsEvent[];
  applications: ApplicationRecord[];
  crmContacts: CrmContact[];
  submissions: FormSubmissionRecord[];
  emailLogs: EmailLogRecord[];
  privyrConfig: PrivyrConfig;
  privyrLogs: PrivyrLogRecord[];
}
