import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Inbox, Mail, Search, Send, X } from 'lucide-react';
import type { EmailLogItem, FormType, SubmissionItem } from './types';

interface WpInboxViewProps {
  submissions: SubmissionItem[];
  loading: boolean;
}

export function WpInboxView({ submissions, loading }: WpInboxViewProps) {
  const [formFilter, setFormFilter] = useState<'all' | FormType>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SubmissionItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (formFilter !== 'all' && sub.formType !== formFilter) return false;
      if (!q) return true;
      return (
        sub.fullName.toLowerCase().includes(q) ||
        sub.email.toLowerCase().includes(q) ||
        sub.subject.toLowerCase().includes(q) ||
        sub.summary.toLowerCase().includes(q)
      );
    });
  }, [submissions, formFilter, search]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#C3C4C7] rounded-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: 'All Forms' },
              { key: 'apply', label: 'Apply' },
              { key: 'payment', label: 'Payments' },
              { key: 'contact', label: 'Contact' },
              { key: 'certificate', label: 'Certificates' },
              { key: 'newsletter', label: 'Newsletter' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFormFilter(tab.key)}
              className={`px-3 py-1.5 rounded-sm text-xs font-medium cursor-pointer ${
                formFilter === tab.key
                  ? 'bg-[#2271B1] text-white'
                  : 'bg-[#F0F0F1] text-[#1D2327] hover:bg-[#DCDCDE]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search
            className="size-3.5 text-[#646970] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search submissions..."
            className="w-full rounded-sm border border-[#8C8F94] pl-8 pr-3 py-1.5 min-h-[36px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white border border-[#C3C4C7] rounded-sm overflow-hidden">
        {loading && submissions.length === 0 ? (
          <div className="p-6 text-xs text-[#646970]">Loading form submissions...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <Inbox className="size-8 text-[#8C8F94] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1D2327]">No form submissions match this filter</p>
            <p className="mt-1 text-xs text-[#646970]">
              Every Contact, Payment, Application, Certificate, and Newsletter entry appears here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#DCDCDE]">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F6F7F7] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="uppercase font-bold text-[#2271B1]">{item.formType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#1D2327]">{item.fullName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#646970]">{item.email}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#50575E] truncate">{item.summary}</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-[11px] font-mono tabular-nums text-[#646970]">
                    {new Date(item.createdAt).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#C3C4C7] bg-white hover:border-[#2271B1] hover:text-[#2271B1] px-2.5 py-1.5 text-xs font-medium text-[#1D2327] cursor-pointer"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    <span>View</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Form submission details"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl bg-white border border-[#C3C4C7] rounded-sm shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1D2327] text-white px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase font-mono text-[#72AEE6]">{selected.formType}</p>
                <h3 className="text-sm font-semibold">{selected.subject}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="p-1 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4 max-h-[70dvh] overflow-y-auto divide-y divide-[#DCDCDE] text-xs">
              {Object.entries(selected.payload)
                .filter(([k]) => k !== '_gotcha')
                .map(([key, val]) => (
                  <div key={key} className="py-2 grid grid-cols-3 gap-2">
                    <span className="font-semibold text-[#50575E] capitalize">{key}</span>
                    <span className="col-span-2 text-[#1D2327] break-words">
                      {typeof val === 'object' ? JSON.stringify(val) : String(val ?? '')}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface WpEmailLogsViewProps {
  emails: EmailLogItem[];
  providerStatus: {
    configured: boolean;
    provider: 'smtp' | 'resend' | 'none';
    adminAlertEmail: string;
    fromAddress: string;
  } | null;
  loading: boolean;
  onSendTestEmail: (to?: string) => Promise<{ ok: boolean; message: string }>;
}

export function WpEmailLogsView({
  emails,
  providerStatus,
  loading,
  onSendTestEmail,
}: WpEmailLogsViewProps) {
  const [testRecipient, setTestRecipient] = useState(providerStatus?.adminAlertEmail || 'admissions@pfbci.org.ng');
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleTest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (testing) return;
    setTesting(true);
    const res = await onSendTestEmail(testRecipient);
    setTesting(false);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#C3C4C7] rounded-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#1D2327]">
            Dual Instant Email Pipeline (Admin Alert + User Welcome)
          </h2>
          <p className="text-xs text-[#50575E]">
            Every form triggers an instant alert to{' '}
            <span className="font-mono text-[#1D2327]">
              {providerStatus?.adminAlertEmail || 'admissions@pfbci.org.ng'}
            </span>{' '}
            and a welcome email to the user. Provider:{' '}
            <strong className="text-[#1D2327]">
              {providerStatus?.configured
                ? providerStatus.provider.toUpperCase()
                : 'Outbox Log Only (configure SMTP_* or RESEND_API_KEY in environment secrets for live inbox delivery)'}
            </strong>
          </p>
        </div>

        <form onSubmit={handleTest} className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            type="email"
            value={testRecipient}
            onChange={(e) => setTestRecipient(e.target.value)}
            placeholder="Test email recipient"
            className="rounded-sm border border-[#8C8F94] px-3 py-1.5 min-h-[38px] text-xs text-[#1D2327] w-56"
          />
          <button
            type="submit"
            disabled={testing}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-3.5 py-1.5 min-h-[38px] text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            <Send className="size-3.5" aria-hidden="true" />
            <span>{testing ? 'Sending...' : 'Send Test Email'}</span>
          </button>
        </form>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-sm border px-4 py-2.5 text-xs ${
            feedback.ok
              ? 'border-[#00A32A] bg-[#EDFAEF] text-[#1D2327]'
              : 'border-[#D63638] bg-[#FCF0F1] text-[#1D2327]'
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="bg-white border border-[#C3C4C7] rounded-sm overflow-hidden">
        {loading && emails.length === 0 ? (
          <div className="p-6 text-xs text-[#646970]">Loading email audit log...</div>
        ) : emails.length === 0 ? (
          <div className="p-8 text-center">
            <Mail className="size-8 text-[#8C8F94] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1D2327]">No emails triggered yet</p>
            <p className="mt-1 text-xs text-[#646970]">
              Submit any form on the website or click Send Test Email above to inspect the generated emails.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C3C4C7] bg-[#F6F7F7] text-xs font-semibold text-[#1D2327]">
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Recipient</th>
                  <th className="py-2.5 px-3">Subject &amp; Preview</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCDCDE] text-xs">
                {emails.map((em) => (
                  <tr key={em.id} className="hover:bg-[#F6F7F7]">
                    <td className="py-2.5 px-3 font-mono tabular-nums text-[#646970] whitespace-nowrap">
                      {new Date(em.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#1D2327] whitespace-nowrap">
                      {em.direction === 'admin_alert'
                        ? 'Admin Instant Alert'
                        : em.direction === 'user_welcome'
                          ? 'User Welcome Email'
                          : em.direction === 'approval_notice'
                            ? 'Approval Notice'
                            : 'System Test'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#2271B1]">{em.to}</td>
                    <td className="py-2.5 px-3 max-w-md">
                      <p className="font-semibold text-[#1D2327] truncate">{em.subject}</p>
                      <p className="text-[11px] text-[#646970] truncate">{em.bodyPreview}</p>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {em.status === 'sent' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#007017]">
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          <span>Sent ({em.provider.toUpperCase()})</span>
                        </span>
                      ) : em.status === 'logged' ? (
                        <span className="font-medium text-[#996800]">Logged in Outbox</span>
                      ) : (
                        <span className="font-semibold text-[#B32D2E]" title={em.errorMessage}>
                          Failed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
