import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Save, Webhook } from 'lucide-react';
import type { SettingsResponse } from './types';

interface WpSettingsViewProps {
  settings: SettingsResponse | null;
  onSavePrivyr: (payload: {
    webhookUrl: string;
    authHeaderName: string;
    authHeaderValue: string;
    autoSyncOnSubmit: boolean;
  }) => Promise<{ ok: boolean; message: string }>;
  onTestPrivyr: () => Promise<{ ok: boolean; message: string }>;
}

export function WpSettingsView({ settings, onSavePrivyr, onTestPrivyr }: WpSettingsViewProps) {
  const [webhookUrl, setWebhookUrl] = useState(settings?.privyr.webhookUrl || '');
  const [authHeaderName, setAuthHeaderName] = useState(settings?.privyr.authHeaderName || 'Authorization');
  const [authHeaderValue, setAuthHeaderValue] = useState('');
  const [autoSyncOnSubmit, setAutoSyncOnSubmit] = useState(
    settings?.privyr.autoSyncOnSubmit ?? true,
  );
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (settings) {
      setWebhookUrl(settings.privyr.webhookUrl || '');
      setAuthHeaderName(settings.privyr.authHeaderName || 'Authorization');
      setAutoSyncOnSubmit(settings.privyr.autoSyncOnSubmit);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    const result = await onSavePrivyr({
      webhookUrl,
      authHeaderName,
      authHeaderValue,
      autoSyncOnSubmit,
    });
    setSaving(false);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setAuthHeaderValue('');
    }
  };

  const handleTest = async () => {
    if (testing) return;
    setTesting(true);
    setFeedback(null);
    const result = await onTestPrivyr();
    setTesting(false);
    setFeedback({ ok: result.ok, text: result.message });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Privyr Webhook Settings */}
      <section className="lg:col-span-7 bg-white border border-[#C3C4C7] rounded-sm">
        <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center gap-2">
          <Webhook className="size-4 text-[#2271B1]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#1D2327]">
            Privyr CRM Webhook Integration
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
          <p className="text-xs text-[#50575E] leading-relaxed">
            Connect your Privyr Custom Webhook URL (from Privyr App → Integrations → Custom Webhook) so new website leads sync automatically and you can broadcast messages to Paid or Unpaid users directly from your PFBCI CRM.
          </p>

          {settings?.privyr.envOverrideActive ? (
            <div className="rounded-sm border border-[#2271B1] bg-[#F0F6FC] p-3 text-xs text-[#1D2327]">
              <strong>Environment Variable Active:</strong> <code className="font-mono">PRIVYR_WEBHOOK_URL</code> is currently set on the server and takes priority over the field below.
            </div>
          ) : null}

          <div>
            <label htmlFor="privyr-webhook-url" className="block text-xs font-semibold text-[#1D2327] mb-1">
              Privyr Webhook URL (HTTPS)
            </label>
            <input
              id="privyr-webhook-url"
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://www.privyr.com/api/v1/incoming-webhook/..."
              className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 min-h-[40px] text-xs font-mono text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="privyr-auth-name" className="block text-xs font-semibold text-[#1D2327] mb-1">
                Optional Auth Header Name
              </label>
              <input
                id="privyr-auth-name"
                type="text"
                value={authHeaderName}
                onChange={(e) => setAuthHeaderName(e.target.value)}
                placeholder="Authorization"
                className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 min-h-[38px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="privyr-auth-val" className="block text-xs font-semibold text-[#1D2327] mb-1">
                Optional Auth Header Secret
              </label>
              <input
                id="privyr-auth-val"
                type="password"
                value={authHeaderValue}
                onChange={(e) => setAuthHeaderValue(e.target.value)}
                placeholder={
                  settings?.privyr.hasAuthHeaderValue
                    ? 'Saved (leave blank to keep existing)'
                    : 'Optional Bearer token or API secret'
                }
                className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 min-h-[38px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#1D2327] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={autoSyncOnSubmit}
              onChange={(e) => setAutoSyncOnSubmit(e.target.checked)}
              className="size-4 accent-[#2271B1]"
            />
            <span>Automatically push every new website form user to Privyr CRM upon submission</span>
          </label>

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

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-4 py-2 min-h-[40px] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save className="size-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Privyr Settings'}</span>
            </button>
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#2271B1] bg-white hover:bg-[#F0F6FC] text-[#2271B1] px-4 py-2 min-h-[40px] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <span>{testing ? 'Testing...' : 'Send Test Payload'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Email & Security Configuration Status */}
      <div className="lg:col-span-5 space-y-5">
        <section className="bg-white border border-[#C3C4C7] rounded-sm p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Mail className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">
              Automated Email Configuration
            </h2>
          </div>
          <div className="text-xs text-[#50575E] space-y-2 leading-relaxed">
            <p>
              <strong>Admin Alert Inbox:</strong>{' '}
              <span className="font-mono text-[#1D2327]">
                {settings?.emailProvider.adminAlertEmail || 'admissions@pfbci.org.ng'}
              </span>
            </p>
            <p>
              <strong>Sender Identity:</strong>{' '}
              <span className="text-[#1D2327]">{settings?.emailProvider.fromAddress}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <strong>Live Delivery Status:</strong>
              {settings?.emailProvider.configured ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#007017]">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  <span>Active ({settings.emailProvider.provider.toUpperCase()})</span>
                </span>
              ) : (
                <span className="font-semibold text-[#996800]">Outbox Log Mode</span>
              )}
            </p>
            <p className="pt-2 border-t border-[#DCDCDE] text-[11px] text-[#646970]">
              To dispatch real emails from <code className="font-mono">admissions@pfbci.org.ng</code> to external inboxes, configure either <code className="font-mono">SMTP_HOST / SMTP_USER / SMTP_PASS</code> or <code className="font-mono">RESEND_API_KEY</code> in your server environment secrets.
            </p>
          </div>
        </section>

        <section className="bg-white border border-[#C3C4C7] rounded-sm p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">
              Admin Access Route
            </h2>
          </div>
          <p className="text-xs text-[#50575E] leading-relaxed">
            This portal is intentionally hidden from public website navigation and search engine indexing. Bookmark <span className="font-mono text-[#1D2327]">/adminlogin</span> directly for staff access.
          </p>
        </section>
      </div>
    </div>
  );
}
