import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  Search,
  Send,
  Users,
} from 'lucide-react';
import type { CrmContactItem, FormType, PrivyrLogItem } from './types';

interface WpCrmPrivyrViewProps {
  contacts: CrmContactItem[];
  privyrLogs: PrivyrLogItem[];
  privyrConfigured: boolean;
  loading: boolean;
  onSyncContact: (id: string) => Promise<void>;
  onSendBroadcast: (payload: {
    audience: 'all' | 'paid' | 'unpaid' | 'selected';
    selectedIds?: string[];
    subject: string;
    message: string;
    channel: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onGoToSettings: () => void;
}

const MESSAGE_TEMPLATES = [
  {
    label: 'Unpaid Fee Reminder',
    audience: 'unpaid' as const,
    subject: 'Complete Your PFBCI Application — Bank Transfer Steps',
    message:
      'Greetings {{name}}, thank you for starting your journey with Pillars of Fire Bible College International (Ref: {{reference}}). Kindly settle your application fee into Providus Bank (9639902316) and submit payment proof on pfbci.org.ng/fees-and-payment so our Admissions team can approve your cohort seat.',
  },
  {
    label: 'Paid Orientation Welcome',
    audience: 'paid' as const,
    subject: 'Welcome to PFBCI — Orientation & Study Details',
    message:
      'Congratulations {{name}}! Your payment and application (Ref: {{reference}}) are verified. Stay ready for orientation details and class timetable from PFBCI Admissions.',
  },
  {
    label: 'General Intake Announcement',
    audience: 'all' as const,
    subject: 'PFBCI New Cohort Enrolment Open',
    message:
      'Greetings {{name}}, registration is open for online and Lagos on-campus ministerial programmes at Pillars of Fire Bible College International. Reply or reach +234 803 637 2313 for guidance.',
  },
];

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function WpCrmPrivyrView({
  contacts,
  privyrLogs,
  privyrConfigured,
  loading,
  onSyncContact,
  onSendBroadcast,
  onGoToSettings,
}: WpCrmPrivyrViewProps) {
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | FormType>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [audience, setAudience] = useState<'all' | 'paid' | 'unpaid' | 'selected'>('all');
  const [channel, setChannel] = useState('Privyr WhatsApp / CRM Follow-up');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (paymentFilter !== 'all' && c.paymentStatus !== paymentFilter) return false;
      if (sourceFilter !== 'all' && !c.sourceForms.includes(sourceFilter)) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.applicationRef || '').toLowerCase().includes(q) ||
        c.programInterest.toLowerCase().includes(q)
      );
    });
  }, [contacts, paymentFilter, sourceFilter, search]);

  const paidCount = contacts.filter((c) => c.paymentStatus === 'paid').length;
  const unpaidCount = contacts.filter((c) => c.paymentStatus === 'unpaid').length;

  const targetCount =
    audience === 'all'
      ? contacts.length
      : audience === 'paid'
        ? paidCount
        : audience === 'unpaid'
          ? unpaidCount
          : selectedIds.length;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = filteredContacts.map((c) => c.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  };

  const handleBroadcastSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    setFeedback(null);

    if (audience === 'selected' && selectedIds.length === 0) {
      setFeedback({ ok: false, text: 'Select at least one CRM contact in the table below.' });
      return;
    }

    setSending(true);
    const result = await onSendBroadcast({
      audience,
      selectedIds: audience === 'selected' ? selectedIds : undefined,
      subject,
      message,
      channel,
    });
    setSending(false);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setSubject('');
      setMessage('');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Full Name',
      'Email',
      'Phone',
      'Payment Status',
      'Forms Submitted',
      'Programme / Interest',
      'Country',
      'Reference',
      'Privyr Sync',
      'Updated At',
    ];
    const rows = filteredContacts.map((c) => [
      c.fullName,
      c.email,
      c.phone,
      c.paymentStatus,
      c.sourceForms.join(' / '),
      c.programInterest,
      c.country,
      c.applicationRef || '',
      c.privyrSyncStatus,
      c.updatedAt,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pfbci-crm-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Privyr Webhook Broadcast Composer */}
      <section className="bg-white border border-[#C3C4C7] rounded-sm">
        <div className="px-4 py-3 border-b border-[#DCDCDE] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Send className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">
              Send Message via Privyr Webhook
            </h2>
          </div>
          <div className="text-xs">
            {privyrConfigured ? (
              <span className="font-medium text-[#007017]">Privyr Webhook Connected</span>
            ) : (
              <button
                type="button"
                onClick={onGoToSettings}
                className="font-semibold text-[#B32D2E] hover:underline cursor-pointer"
              >
                Privyr Webhook URL Required — Configure in Settings →
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleBroadcastSubmit} className="p-4 sm:p-5 space-y-4">
          {/* Quick Templates */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#646970]">Quick templates:</span>
            {MESSAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setAudience(tpl.audience);
                  setSubject(tpl.subject);
                  setMessage(tpl.message);
                }}
                className="rounded-sm border border-[#C3C4C7] bg-[#F6F7F7] hover:border-[#2271B1] hover:text-[#2271B1] px-2.5 py-1 text-xs font-medium text-[#1D2327] transition-colors cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D2327] mb-1.5">
                Target Registered Users
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  { key: 'all' as const, label: `All (${contacts.length})` },
                  { key: 'paid' as const, label: `Paid (${paidCount})` },
                  { key: 'unpaid' as const, label: `Unpaid (${unpaidCount})` },
                  { key: 'selected' as const, label: `Selected (${selectedIds.length})` },
                ].map((seg) => (
                  <button
                    key={seg.key}
                    type="button"
                    onClick={() => setAudience(seg.key)}
                    className={`px-2.5 py-2 rounded-sm text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      audience === seg.key
                        ? 'bg-[#2271B1] text-white'
                        : 'bg-[#F0F0F1] text-[#1D2327] hover:bg-[#DCDCDE]'
                    }`}
                  >
                    {seg.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="privyr-channel" className="block text-xs font-semibold text-[#1D2327] mb-1.5">
                Privyr Follow-Up Channel Label
              </label>
              <select
                id="privyr-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-sm border border-[#8C8F94] bg-white px-3 py-2 min-h-[38px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
              >
                <option value="Privyr WhatsApp / CRM Follow-up">Privyr WhatsApp / CRM Follow-up</option>
                <option value="SMS Follow-up">SMS Follow-up</option>
                <option value="Email Broadcast">Email Broadcast</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="privyr-subject" className="block text-xs font-semibold text-[#1D2327] mb-1">
              Campaign / Message Subject
            </label>
            <input
              id="privyr-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Cohort Orientation Schedule or Tuition Payment Reminder"
              className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 min-h-[38px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="privyr-message" className="block text-xs font-semibold text-[#1D2327] mb-1">
              Message Body (supports {'{{name}}'} and {'{{reference}}'})
            </label>
            <textarea
              id="privyr-message"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the message to trigger through your Privyr CRM webhook..."
              className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
            />
          </div>

          {feedback ? (
            <div
              role="status"
              className={`rounded-sm border px-3.5 py-2.5 text-xs ${
                feedback.ok
                  ? 'border-[#00A32A] bg-[#EDFAEF] text-[#1D2327]'
                  : 'border-[#D63638] bg-[#FCF0F1] text-[#1D2327]'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#646970] font-mono tabular-nums">
              Recipients matched: {targetCount}
            </span>
            <button
              type="submit"
              disabled={sending || targetCount === 0}
              className="inline-flex items-center gap-2 rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="size-3.5" aria-hidden="true" />
              <span>{sending ? 'Sending to Privyr...' : `Send to ${targetCount} Users via Privyr`}</span>
            </button>
          </div>
        </form>
      </section>

      {/* CRM Directory */}
      <section className="bg-white border border-[#C3C4C7] rounded-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DCDCDE] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">
              CRM Contacts — All Website Form Users ({filteredContacts.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              {(['all', 'paid', 'unpaid'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setPaymentFilter(status)}
                  className={`px-2.5 py-1.5 rounded-sm text-xs font-medium capitalize cursor-pointer ${
                    paymentFilter === status
                      ? 'bg-[#2271B1] text-white'
                      : 'bg-[#F0F0F1] text-[#1D2327] hover:bg-[#DCDCDE]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'all' | FormType)}
              aria-label="Filter by source form"
              className="rounded-sm border border-[#8C8F94] bg-white px-2.5 py-1.5 min-h-[34px] text-xs text-[#1D2327]"
            >
              <option value="all">All Forms</option>
              <option value="apply">Applications</option>
              <option value="payment">Payment Confirmations</option>
              <option value="contact">Contact Enquiries</option>
              <option value="certificate">Certificate Requests</option>
              <option value="newsletter">Newsletter</option>
            </select>

            <div className="relative flex-1 sm:w-52">
              <Search
                className="size-3.5 text-[#646970] absolute left-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts..."
                className="w-full rounded-sm border border-[#8C8F94] pl-8 pr-2.5 py-1.5 min-h-[34px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredContacts.length === 0}
              className="inline-flex items-center gap-1 rounded-sm border border-[#2271B1] bg-white hover:bg-[#F0F6FC] text-[#2271B1] px-2.5 py-1.5 min-h-[34px] text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {loading && contacts.length === 0 ? (
          <div className="p-6 text-xs text-[#646970]">Loading CRM contacts...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-[#1D2327]">No CRM contacts yet</p>
            <p className="mt-1 text-xs text-[#646970]">
              Anyone who submits Apply, Contact, Payment, Certificate, or Newsletter forms is automatically saved here.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#C3C4C7] bg-[#F6F7F7] text-xs font-semibold text-[#1D2327]">
                    <th className="py-2.5 px-3 w-8">
                      <input
                        type="checkbox"
                        aria-label="Select all visible contacts"
                        checked={
                          filteredContacts.length > 0 &&
                          filteredContacts.every((c) => selectedIds.includes(c.id))
                        }
                        onChange={toggleSelectAllVisible}
                        className="accent-[#2271B1]"
                      />
                    </th>
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Forms Submitted</th>
                    <th className="py-2.5 px-3">Interest / Ref</th>
                    <th className="py-2.5 px-3">Payment Status</th>
                    <th className="py-2.5 px-3">Privyr Sync</th>
                    <th className="py-2.5 px-3 text-right">Sync</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCDCDE] text-xs">
                  {filteredContacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-[#F6F7F7] transition-colors">
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${contact.fullName}`}
                          checked={selectedIds.includes(contact.id)}
                          onChange={() => toggleSelect(contact.id)}
                          className="accent-[#2271B1]"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-[#1D2327]">{contact.fullName}</p>
                        <p className="text-[11px] text-[#646970]">
                          {contact.email} {contact.phone ? `· ${contact.phone}` : ''}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-[#50575E] capitalize">
                        {contact.sourceForms.join(' · ')}
                      </td>
                      <td className="py-2.5 px-3 max-w-[200px]">
                        <p className="truncate text-[#1D2327]">{contact.programInterest || 'General'}</p>
                        {contact.applicationRef ? (
                          <p className="text-[11px] font-mono tabular-nums text-[#2271B1]">
                            {contact.applicationRef}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-2.5 px-3">
                        {contact.paymentStatus === 'paid' ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#007017]">
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            <span>Paid</span>
                          </span>
                        ) : (
                          <span className="font-medium text-[#B32D2E]">Unpaid</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#50575E]">
                        {contact.privyrSyncStatus === 'synced'
                          ? 'Synced'
                          : contact.privyrSyncStatus === 'failed'
                            ? 'Retry needed'
                            : 'Local CRM'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          disabled={syncingId === contact.id}
                          onClick={async () => {
                            setSyncingId(contact.id);
                            await onSyncContact(contact.id);
                            setSyncingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-sm border border-[#C3C4C7] bg-white hover:border-[#2271B1] hover:text-[#2271B1] px-2.5 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className="size-3" aria-hidden="true" />
                          <span>{syncingId === contact.id ? 'Syncing...' : 'Sync Privyr'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Contact Cards */}
            <div className="md:hidden divide-y divide-[#DCDCDE]">
              {filteredContacts.map((contact) => (
                <div key={contact.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(contact.id)}
                        onChange={() => toggleSelect(contact.id)}
                        className="mt-1 accent-[#2271B1]"
                      />
                      <div>
                        <span className="text-sm font-semibold text-[#1D2327] block">
                          {contact.fullName}
                        </span>
                        <span className="text-xs text-[#646970] block">{contact.email}</span>
                      </div>
                    </label>
                    <span
                      className={`text-xs font-semibold ${
                        contact.paymentStatus === 'paid' ? 'text-[#007017]' : 'text-[#B32D2E]'
                      }`}
                    >
                      {contact.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                  <p className="text-xs text-[#50575E] capitalize">
                    Forms: {contact.sourceForms.join(' · ')}
                  </p>
                  <button
                    type="button"
                    disabled={syncingId === contact.id}
                    onClick={async () => {
                      setSyncingId(contact.id);
                      await onSyncContact(contact.id);
                      setSyncingId(null);
                    }}
                    className="w-full rounded-sm border border-[#C3C4C7] bg-[#F6F7F7] hover:border-[#2271B1] py-2 text-xs font-medium text-[#1D2327] cursor-pointer"
                  >
                    {syncingId === contact.id ? 'Syncing...' : 'Push Contact to Privyr'}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Privyr Webhook Delivery History */}
      <section className="bg-white border border-[#C3C4C7] rounded-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DCDCDE]">
          <h2 className="text-sm font-semibold text-[#1D2327]">
            Privyr Webhook Dispatch History
          </h2>
        </div>
        {privyrLogs.length === 0 ? (
          <p className="p-4 text-xs text-[#646970]">
            Privyr webhook syncs and broadcasts will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C3C4C7] bg-[#F6F7F7] text-xs font-semibold text-[#1D2327]">
                  <th className="py-2 px-3">Time</th>
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3">Audience</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCDCDE] text-xs">
                {privyrLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F6F7F7]">
                    <td className="py-2 px-3 font-mono tabular-nums text-[#646970] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2 px-3 font-medium text-[#1D2327] capitalize">
                      {log.action.replace('_', ' ')}
                    </td>
                    <td className="py-2 px-3 text-[#50575E]">{log.audience}</td>
                    <td className="py-2 px-3 font-mono tabular-nums">
                      <span className={log.ok ? 'text-[#007017] font-semibold' : 'text-[#B32D2E] font-semibold'}>
                        {log.ok ? `OK (${log.statusCode ?? 200})` : `Failed (${log.statusCode ?? 'ERR'})`}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-[#50575E] max-w-[260px] truncate">
                      {log.responsePreview}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
