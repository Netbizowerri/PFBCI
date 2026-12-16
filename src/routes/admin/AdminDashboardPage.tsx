import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ExternalLink,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/src/app/AdminAuthContext';
import { SITE_CONFIG } from '@/src/content/site';
import type {
  AdminSection,
  ApplicationItem,
  ApprovalStatus,
  CrmContactItem,
  EmailLogItem,
  PaymentStatus,
  PrivyrLogItem,
  OverviewResponse,
  SettingsResponse,
  SubmissionItem,
} from '@/src/components/admin/types';
import { WpAnalyticsView } from '@/src/components/admin/WpAnalyticsView';
import { WpApplicationsView } from '@/src/components/admin/WpApplicationsView';
import { WpCrmPrivyrView } from '@/src/components/admin/WpCrmPrivyrView';
import { WpEmailLogsView, WpInboxView } from '@/src/components/admin/WpInboxAndEmailsView';
import { WpSettingsView } from '@/src/components/admin/WpSettingsView';

const SECTION_META: Record<AdminSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'All website analytics, visitor traffic, programme demand, and admissions funnel',
  },
  applications: {
    title: 'Applications',
    subtitle: 'Review student applicants, verify Providus Bank fees, and approve admissions',
  },
  crm: {
    title: 'CRM & Privyr',
    subtitle: 'All registered form users synced with Privyr CRM webhook for Paid & Unpaid messaging',
  },
  inbox: {
    title: 'Form Inbox',
    subtitle: 'All Contact, Payment Confirmation, Certificate Request, and Newsletter entries',
  },
  emails: {
    title: 'Email Logs',
    subtitle: 'Instant admin alert emails and automated welcome emails sent to users',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Privyr webhook integration and automated email delivery status',
  },
};

export function Component() {
  const { isAuthenticated, user, logout, authFetch } = useAdminAuth();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [crmContacts, setCrmContacts] = useState<CrmContactItem[]>([]);
  const [privyrLogs, setPrivyrLogs] = useState<PrivyrLogItem[]>([]);
  const [privyrConfigured, setPrivyrConfigured] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [emails, setEmails] = useState<EmailLogItem[]>([]);
  const [emailProvider, setEmailProvider] = useState<OverviewResponse['emailProvider'] | null>(null);
  const [settings, setSettings] = useState<SettingsResponse | null>(null);

  useEffect(() => {
    document.title = `PFBCI Admin — ${SECTION_META[section].title}`;
  }, [section]);

  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex,nofollow');
  }, []);

  const showToast = useCallback((ok: boolean, text: string) => {
    setToast({ ok, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAllData = useCallback(
    async (silent = false) => {
      if (!isAuthenticated) return;
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [ovRes, appRes, crmRes, subRes, emRes, setRes] = await Promise.all([
          authFetch('/api/admin/overview'),
          authFetch('/api/admin/applications'),
          authFetch('/api/admin/crm'),
          authFetch('/api/admin/submissions'),
          authFetch('/api/admin/emails'),
          authFetch('/api/admin/settings'),
        ]);

        if (ovRes.ok) {
          const data = (await ovRes.json()) as OverviewResponse;
          setOverview(data);
        }
        if (appRes.ok) {
          const data = (await appRes.json()) as { applications: ApplicationItem[] };
          setApplications(data.applications || []);
        }
        if (crmRes.ok) {
          const data = (await crmRes.json()) as {
            contacts: CrmContactItem[];
            privyrLogs: PrivyrLogItem[];
            privyrConfigured: boolean;
          };
          setCrmContacts(data.contacts || []);
          setPrivyrLogs(data.privyrLogs || []);
          setPrivyrConfigured(Boolean(data.privyrConfigured));
        }
        if (subRes.ok) {
          const data = (await subRes.json()) as { submissions: SubmissionItem[] };
          setSubmissions(data.submissions || []);
        }
        if (emRes.ok) {
          const data = (await emRes.json()) as {
            emails: EmailLogItem[];
            providerStatus: OverviewResponse['emailProvider'];
          };
          setEmails(data.emails || []);
          setEmailProvider(data.providerStatus || null);
        }
        if (setRes.ok) {
          const data = (await setRes.json()) as SettingsResponse;
          setSettings(data);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authFetch, isAuthenticated],
  );

  useEffect(() => {
    void loadAllData(false);
  }, [loadAllData]);

  if (!isAuthenticated) {
    return <Navigate to="/adminlogin" replace />;
  }

  const handleUpdateApplication = async (
    id: string,
    payload: {
      paymentStatus?: PaymentStatus;
      approvalStatus?: ApprovalStatus;
      adminNotes?: string;
      sendApprovalEmail?: boolean;
    },
  ) => {
    const res = await authFetch(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      approvalEmailStatus?: string | null;
    };

    if (!res.ok || !data.ok) {
      showToast(false, data.message || 'Unable to update application.');
      return;
    }

    await loadAllData(true);
    if (payload.approvalStatus === 'approved') {
      showToast(
        true,
        `Application approved & CRM marked paid${data.approvalEmailStatus ? ` (Approval email: ${data.approvalEmailStatus})` : ''}.`,
      );
    } else {
      showToast(true, 'Application status updated.');
    }
  };

  const handleSyncContact = async (id: string) => {
    const res = await authFetch(`/api/admin/crm/${id}/sync-privyr`, { method: 'POST' });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; log?: PrivyrLogItem };
    await loadAllData(true);
    if (data.ok) {
      showToast(true, 'Contact synced with Privyr CRM webhook.');
    } else {
      showToast(false, data.log?.responsePreview || 'Privyr webhook sync failed.');
    }
  };

  const handleSendBroadcast = async (payload: {
    audience: 'all' | 'paid' | 'unpaid' | 'selected';
    selectedIds?: string[];
    subject: string;
    message: string;
    channel: string;
  }) => {
    const res = await authFetch('/api/admin/privyr/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      deliveredCount?: number;
      failedCount?: number;
      message?: string;
      log?: PrivyrLogItem;
    };
    await loadAllData(true);
    const msg = data.ok
      ? `Privyr webhook delivered to ${data.deliveredCount} user(s).`
      : data.log?.responsePreview || data.message || 'Privyr broadcast failed.';
    showToast(Boolean(data.ok), msg);
    return { ok: Boolean(data.ok), message: msg };
  };

  const handleSendTestEmail = async (to?: string) => {
    const res = await authFetch('/api/admin/emails/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      result?: { status?: string; errorMessage?: string };
    };
    await loadAllData(true);
    const msg = data.ok
      ? `Test email processed (${data.result?.status || 'ok'}).`
      : data.result?.errorMessage || 'Test email failed.';
    return { ok: Boolean(data.ok), message: msg };
  };

  const handleSavePrivyr = async (payload: {
    webhookUrl: string;
    authHeaderName: string;
    authHeaderValue: string;
    autoSyncOnSubmit: boolean;
  }) => {
    const res = await authFetch('/api/admin/settings/privyr', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
    await loadAllData(true);
    const msg = data.ok
      ? 'Privyr webhook settings saved.'
      : data.message || 'Unable to save Privyr settings.';
    showToast(Boolean(data.ok), msg);
    return { ok: Boolean(data.ok), message: msg };
  };

  const handleTestPrivyr = async () => {
    const res = await authFetch('/api/admin/settings/privyr/test', { method: 'POST' });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; log?: PrivyrLogItem };
    await loadAllData(true);
    const msg = data.ok
      ? `Privyr webhook responded OK (${data.log?.statusCode ?? 200}).`
      : data.log?.responsePreview || 'Privyr webhook test failed.';
    showToast(Boolean(data.ok), msg);
    return { ok: Boolean(data.ok), message: msg };
  };

  const pendingCount = overview?.metrics.pendingApprovals ?? applications.filter((a) => a.approvalStatus === 'pending').length;

  const navItems: {
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: GraduationCap, count: pendingCount },
    { id: 'crm', label: 'CRM & Privyr', icon: Users, count: crmContacts.length },
    { id: 'inbox', label: 'Form Inbox', icon: Inbox, count: submissions.length },
    { id: 'emails', label: 'Email Logs', icon: Mail, count: emails.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const selectSection = (next: AdminSection) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[#F0F0F1] text-[#1D2327] flex flex-col">
      {/* Classic WordPress Top Admin Bar */}
      <header className="sticky top-0 z-40 h-11 bg-[#1D2327] text-[#F0F0F1] border-b border-black/30 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
            className="lg:hidden inline-flex items-center justify-center size-8 rounded-sm hover:bg-[#2C3338] text-[#F0F0F1] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>

          <span className="font-semibold text-xs sm:text-sm tracking-tight text-white whitespace-nowrap truncate">
            {SITE_CONFIG.acronym} Admin
          </span>

          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1 text-xs text-[#C3C4C7] hover:text-[#72AEE6] hover:bg-[#2C3338] px-2.5 py-1 rounded-sm transition-colors whitespace-nowrap"
          >
            <span>Visit Site</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden md:inline text-xs text-[#C3C4C7]">
            Howdy, <strong className="text-white">{user?.username || 'PFBCI admin'}</strong>
          </span>
          <button
            type="button"
            onClick={() => void loadAllData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 text-xs text-[#F0F0F1] hover:text-[#72AEE6] hover:bg-[#2C3338] px-2.5 py-1 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs text-[#F0F0F1] hover:text-[#F86368] hover:bg-[#2C3338] px-2.5 py-1 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Mobile Sidebar Backdrop */}
        {mobileMenuOpen ? (
          <div
            className="lg:hidden fixed inset-0 top-11 z-30 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        ) : null}

        {/* WordPress Left Navigation Sidebar */}
        <aside
          aria-label="Admin navigation"
          className={`fixed lg:sticky top-11 left-0 z-30 h-[calc(100dvh-2.75rem)] w-[220px] shrink-0 bg-[#1D2327] text-[#F0F0F1] flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className="py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#2271B1] text-white'
                      : 'text-[#F0F0F1] hover:bg-[#2C3338] hover:text-[#72AEE6]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 ? (
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-white/90' : 'text-[#A7AAAD]'
                      }`}
                    >
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-white/10 text-[11px] text-[#A7AAAD] space-y-1">
            <p className="font-medium text-white/90">{SITE_CONFIG.shortName} CRM</p>
            <p className="truncate">{SITE_CONFIG.contact.admissionsEmail}</p>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#72AEE6] hover:underline pt-1"
            >
              <span>Open Public Website</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 pb-24 lg:pb-10 max-w-[1360px]">
          {/* WordPress Screen Title Header */}
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-normal text-[#1D2327]">
                {SECTION_META[section].title}
              </h1>
              <p className="mt-0.5 text-xs text-[#646970]">{SECTION_META[section].subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {section !== 'crm' ? (
                <button
                  type="button"
                  onClick={() => selectSection('crm')}
                  className="rounded-sm border border-[#2271B1] bg-white hover:bg-[#F0F6FC] text-[#2271B1] px-3 py-1.5 min-h-[36px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Privyr Broadcast
                </button>
              ) : null}
              {section !== 'applications' ? (
                <button
                  type="button"
                  onClick={() => selectSection('applications')}
                  className="rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-3 py-1.5 min-h-[36px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Review Applications ({pendingCount})
                </button>
              ) : null}
            </div>
          </div>

          {toast ? (
            <div
              role="status"
              className={`mb-4 rounded-sm border bg-white px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 shadow-xs ${
                toast.ok ? 'border-[#00A32A] text-[#007017]' : 'border-[#D63638] text-[#B32D2E]'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notice"
                className="text-[#646970] hover:text-[#1D2327] cursor-pointer"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          {section === 'dashboard' ? (
            <WpAnalyticsView overview={overview} loading={loading} onNavigate={selectSection} />
          ) : null}
          {section === 'applications' ? (
            <WpApplicationsView
              applications={applications}
              loading={loading}
              onUpdateApplication={handleUpdateApplication}
            />
          ) : null}
          {section === 'crm' ? (
            <WpCrmPrivyrView
              contacts={crmContacts}
              privyrLogs={privyrLogs}
              privyrConfigured={privyrConfigured}
              loading={loading}
              onSyncContact={handleSyncContact}
              onSendBroadcast={handleSendBroadcast}
              onGoToSettings={() => selectSection('settings')}
            />
          ) : null}
          {section === 'inbox' ? (
            <WpInboxView submissions={submissions} loading={loading} />
          ) : null}
          {section === 'emails' ? (
            <WpEmailLogsView
              emails={emails}
              providerStatus={emailProvider}
              loading={loading}
              onSendTestEmail={handleSendTestEmail}
            />
          ) : null}
          {section === 'settings' ? (
            <WpSettingsView
              settings={settings}
              onSavePrivyr={handleSavePrivyr}
              onTestPrivyr={handleTestPrivyr}
            />
          ) : null}
        </main>
      </div>

      {/* Mobile Bottom Quick Dock for 1-Tap Thumb Navigation */}
      <nav
        aria-label="Mobile admin quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1D2327] border-t border-black/40 grid grid-cols-5 h-14"
      >
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectSection(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                isActive ? 'bg-[#2271B1] text-white' : 'text-[#C3C4C7] hover:text-white'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="truncate max-w-[60px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default Component;
