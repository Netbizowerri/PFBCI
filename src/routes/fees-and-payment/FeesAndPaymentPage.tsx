import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { FORM_FEES, PROGRAMS } from '@/src/content/programs';
import { paymentConfirmationSchema, type PaymentConfirmationValues } from '@/src/forms/schemas';
import { useFormspreeAction, SubmitStatusButton } from '@/src/forms/useFormspree';
import { formatNGN } from '@/src/lib/format';
import { trackEvent } from '@/src/lib/analytics';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { CopyButton } from '@/src/components/ui/CopyButton';
import { HoneypotField, SelectField, TextareaField, TextField } from '@/src/components/ui/Field';
import { LinkButton } from '@/src/components/ui/Button';

export function Component() {
  const [searchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [values, setValues] = useState<PaymentConfirmationValues>({
    fullName: '',
    email: '',
    referenceNumber: initialRef,
    programSlug: PROGRAMS[0].slug,
    amountPaid: '',
    transferDate: '',
    bankUsed: '',
    note: '',
    _gotcha: '',
  });

  const { state, formAction } = useFormspreeAction<PaymentConfirmationValues>({
    endpoint: 'payment',
    schema: paymentConfirmationSchema,
    buildSubject: (v) => `Payment Confirmation: ${v.referenceNumber} | ${v.fullName}`,
    getReplyTo: (v) => v.email,
  });

  const update = <K extends keyof PaymentConfirmationValues>(
    field: K,
    value: PaymentConfirmationValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <PageMeta
        title="Fees & Bank Transfer Payment | PFBCI Bible College Lagos"
        description="Official Providus Bank Plc transfer details for Pillars of Fire Bible College International tuition, scam-awareness guidance, and payment confirmation form."
        path="/fees-and-payment"
        keywords={[
          'Bible college tuition fees Nigeria',
          'Christian college payment Lagos',
          'Providus Bank Bible college',
          'ministry training tuition Nigeria',
          'PFBCI fees payment',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/fees-and-payment', 'Fees & Bank Transfer Payment', 'Official Providus Bank Plc transfer details for PFBCI tuition, scam-awareness guidance, and payment confirmation form.')} />

      <PageHero
        eyebrow="Tuition & Transfers"
        title="Fees & Payment Instructions"
        description="All application form fees and tuition payments are settled strictly by bank transfer into our official Providus Bank Plc account."
        breadcrumbs={[{ label: 'Fees & Payment' }]}
      />

      <PageSection variant="canvas">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Official Bank Details & Scam Warning */}
          <div className="lg:col-span-5 space-y-5">
            <Card padding="lg" pattern="light" className="bg-[var(--color-bg-subtle)] text-[var(--color-ink)] border-[var(--color-border-strong)]">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                Official Bank Account
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-[var(--color-ink)]">
                {SITE_CONFIG.bankDetails.bankName}
              </h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="pb-3 border-b border-[var(--color-border)]">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Account Name
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--color-ink)]">
                    {SITE_CONFIG.bankDetails.accountName}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[var(--color-border)]">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Bank
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--color-ink)]">
                    {SITE_CONFIG.bankDetails.bankName}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Account Number
                  </dt>
                  <dd className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-wide text-[var(--color-primary)] tabular-nums">
                    {SITE_CONFIG.bankDetails.accountNumber}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <CopyButton
                  value={SITE_CONFIG.bankDetails.accountNumber}
                  label="Copy account number"
                  onCopied={() => trackEvent('copy_account_number')}
                />
              </div>

              <p className="mt-5 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                <strong className="text-[var(--color-ink)]">Transfer Narration:</strong> Please include your application reference number (e.g. <span className="tabular-nums font-medium text-[var(--color-ink)]">PFBCI-20261212-1234</span>) in your bank transfer narration so our bursary can match your payment promptly.
              </p>
            </Card>

            {/* Scam Awareness Callout */}
            <div
              role="note"
              className="rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-tint)] p-5 flex items-start gap-3"
            >
              <ShieldAlert className="size-5 shrink-0 text-[var(--color-accent)] mt-0.5" aria-hidden="true" />
              <div className="text-sm text-[var(--color-ink)]">
                <p className="font-bold text-[var(--color-accent)]">
                  Payment Security Notice
                </p>
                <p className="mt-1 leading-relaxed">
                  {SITE_CONFIG.bankDetails.scamNotice}
                </p>
              </div>
            </div>

            {/* Application Form Fees Schedule */}
            <Card padding="lg">
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Application Form Fees
              </h2>
              <p className="mt-1.5 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                Non-refundable application form fees payable into the official Providus Bank Plc account above. Programme tuition fees vary by level and are confirmed by Admissions.
              </p>
              <dl className="mt-4 divide-y divide-[var(--color-border)] text-sm">
                {FORM_FEES.map((item) => (
                  <div key={item.label} className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="font-semibold text-[var(--color-ink)]">{item.label}</dt>
                    <dd className="text-sm font-bold text-[var(--color-primary)] tabular-nums text-right">
                      {formatNGN(item.amountNGN)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                <LinkButton to="/contact" variant="secondary" className="w-full">
                  Confirm Programme Tuition Schedule
                </LinkButton>
              </div>
            </Card>
          </div>

          {/* Payment Confirmation Form */}
          <div className="lg:col-span-7">
            <Card padding="lg">
              <SectionHeader
                eyebrow="Step 2 After Transfer"
                title="Confirm Your Bank Transfer"
                description="Once you have completed your bank transfer, submit your transfer details below so our bursary and admissions team can verify and send your receipt."
              />

              {state.status === 'success' ? (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-tint)] p-6 flex items-start gap-3"
                >
                  <CheckCircle2 className="size-6 shrink-0 text-[var(--color-success)] mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      Payment Confirmation Sent
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      {state.message} Our Admissions and Accounts Office will reconcile your transfer against Providus Bank records and contact you at {values.email}.
                    </p>
                  </div>
                </div>
              ) : (
                <form action={() => formAction(values)} className="mt-6 space-y-5" noValidate>
                  <HoneypotField
                    value={values._gotcha || ''}
                    onChange={(val) => update('_gotcha', val)}
                  />

                  {state.status === 'error' && state.message ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-tint)] p-4 flex items-start gap-3 text-sm text-[var(--color-ink)]"
                    >
                      <AlertCircle className="size-5 shrink-0 text-[var(--color-accent)] mt-0.5" aria-hidden="true" />
                      <p>{state.message}</p>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Full name"
                      name="fullName"
                      autoComplete="name"
                      required
                      value={values.fullName}
                      onChange={(e) => update('fullName', e.target.value)}
                      error={state.fieldErrors.fullName}
                    />
                    <TextField
                      label="Email address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={values.email}
                      onChange={(e) => update('email', e.target.value)}
                      error={state.fieldErrors.email}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Application reference number"
                      name="referenceNumber"
                      required
                      hint="e.g. PFBCI-20261212-1234"
                      value={values.referenceNumber}
                      onChange={(e) => update('referenceNumber', e.target.value)}
                      error={state.fieldErrors.referenceNumber}
                    />
                    <SelectField
                      label="Programme paid for"
                      name="programSlug"
                      required
                      value={values.programSlug}
                      onChange={(e) => update('programSlug', e.target.value)}
                      error={state.fieldErrors.programSlug}
                    >
                      {PROGRAMS.map((prog) => (
                        <option key={prog.slug} value={prog.slug}>
                          {prog.title}
                        </option>
                      ))}
                    </SelectField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <TextField
                      label="Amount transferred"
                      name="amountPaid"
                      required
                      placeholder="e.g. NGN 15,000"
                      value={values.amountPaid}
                      onChange={(e) => update('amountPaid', e.target.value)}
                      error={state.fieldErrors.amountPaid}
                    />
                    <TextField
                      label="Transfer date"
                      name="transferDate"
                      type="date"
                      required
                      value={values.transferDate}
                      onChange={(e) => update('transferDate', e.target.value)}
                      error={state.fieldErrors.transferDate}
                    />
                    <TextField
                      label="Sending bank / channel"
                      name="bankUsed"
                      required
                      placeholder="e.g. GTBank / Wise"
                      value={values.bankUsed}
                      onChange={(e) => update('bankUsed', e.target.value)}
                      error={state.fieldErrors.bankUsed}
                    />
                  </div>

                  <TextareaField
                    label="Optional note or sender account name"
                    name="note"
                    rows={3}
                    hint="Helpful if the transfer was made from a sponsor or church account."
                    value={values.note || ''}
                    onChange={(e) => update('note', e.target.value)}
                    error={state.fieldErrors.note}
                  />

                  <SubmitStatusButton
                    idleLabel="Submit Payment Confirmation"
                    pendingLabel="Sending Confirmation..."
                  />
                </form>
              )}
            </Card>
          </div>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
