export type AdminSection =
  | 'dashboard'
  | 'applications'
  | 'crm'
  | 'inbox'
  | 'emails'
  | 'settings';

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type FormType = 'apply' | 'contact' | 'payment' | 'certificate' | 'newsletter';

export interface OverviewResponse {
  ok: boolean;
  metrics: {
    totalPageViews: number;
    uniqueVisitors: number;
    totalApplications: number;
    pendingApprovals: number;
    approvedApplications: number;
    paidApplications: number;
    unpaidApplications: number;
    totalCrmContacts: number;
    paidCrmContacts: number;
    unpaidCrmContacts: number;
    totalSubmissions: number;
    totalEmailsLogged: number;
    totalFeeCollectedNGN: number;
    applyStarts: number;
    copyBankCount: number;
  };
  dailySeries: {
    date: string;
    label: string;
    pageViews: number;
    submissions: number;
  }[];
  topPages: { path: string; views: number }[];
  deviceCounts: { desktop: number; mobile: number; tablet: number };
  topPrograms: { slug: string; views: number; applications: number }[];
  formsByType: Record<FormType, number>;
  recentSubmissions: SubmissionItem[];
  recentEmails: EmailLogItem[];
  privyrConfigured: boolean;
  emailProvider: {
    configured: boolean;
    provider: 'smtp' | 'resend' | 'none';
    adminAlertEmail: string;
    fromAddress: string;
  };
}

export interface ApplicationItem {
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

export interface CrmContactItem {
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

export interface SubmissionItem {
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

export interface EmailLogItem {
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

export interface PrivyrLogItem {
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

export interface SettingsResponse {
  ok: boolean;
  privyr: {
    webhookUrl: string;
    envOverrideActive?: boolean;
    effectiveConfigured?: boolean;
    authHeaderName: string;
    hasAuthHeaderValue: boolean;
    autoSyncOnSubmit: boolean;
    updatedAt: string;
  };
  emailProvider: {
    configured: boolean;
    provider: 'smtp' | 'resend' | 'none';
    adminAlertEmail: string;
    fromAddress: string;
  };
}
