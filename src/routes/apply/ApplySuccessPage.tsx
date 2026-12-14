import { useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { formatNGN } from '@/src/lib/format';
import { PageMeta } from '@/src/lib/seo';
import { PageSection } from '@/src/app/PageLayout';
import { Card } from '@/src/components/ui/Card';
import { CopyButton } from '@/src/components/ui/CopyButton';
import { LinkButton } from '@/src/components/ui/Button';
import { HeroPattern } from '@/src/components/ui/HeroPattern';

interface ApplySuccessState {
  referenceNumber?: string;
  fullName?: string;
  email?: string;
  programTitle?: string;
  mode?: 'online' | 'on-campus';
  formFeeNGN?: number;
}

export function Component() {
  const location = useLocation();
  const state = (location.state as ApplySuccessState | null) || {};
  const referenceNumber = state.referenceNumber || 'PFBCI-REFERENCE';

  return (
    <>
      <PageMeta
        title="Application Submitted"
        description="Your application to Pillars of Fire Bible College International has been submitted. Save your reference number and complete your next admissions steps."
        path="/apply/success"
        noIndex
      />

      <PageSection variant="canvas" className="py-16 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="size-8 shrink-0 text-[var(--color-success)] mt-1" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-success)]">
                  Application Received
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
                  Thank You{state.fullName ? `, ${state.fullName}` : ''}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                  Your application{state.programTitle ? ` for ${state.programTitle}` : ''} has been sent to the PFBCI Admissions Office.
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden mt-6 rounded-xl bg-[var(--color-bg-subtle)] border border-[var(--color-border-strong)] p-5">
              <HeroPattern tone="light" />
              <div className="relative z-10">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  Your Application Reference Number
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p id="app-ref-number" className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                    {referenceNumber}
                  </p>
                  <CopyButton value={referenceNumber} label="Copy reference" />
                </div>
                <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
                  Please save this reference number and quote it on all emails and bank transfer narrations.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Next Steps to Complete Enrolment
              </h2>
              <ol className="space-y-3 text-sm text-[var(--color-ink-muted)] leading-relaxed list-decimal pl-5">
                <li>
                  <strong>Email your supporting documents:</strong> Send a recent passport photograph and copies of your prior academic or ministerial certificates to{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.contact.admissionsEmail}?subject=${encodeURIComponent(
                      `Supporting Documents | ${referenceNumber}`,
                    )}`}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    {SITE_CONFIG.contact.admissionsEmail}
                  </a>{' '}
                  with <strong>{referenceNumber}</strong> in the email subject line.
                </li>
                <li>
                  <strong>
                    Pay your application form fee
                    {typeof state.formFeeNGN === 'number' ? ` (${formatNGN(state.formFeeNGN)})` : ''} &amp; confirm tuition via Providus Bank:
                  </strong>{' '}
                  Visit our Fees and Payment page to view official Providus Bank Plc details and submit your payment confirmation once transferred.
                </li>
                <li>
                  <strong>Await orientation schedule:</strong> Our Admissions Officer will confirm your documents and share your {state.mode === 'on-campus' ? 'Lagos campus' : 'online cohort'} orientation timetable.
                </li>
              </ol>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex flex-wrap gap-3">
              <LinkButton
                to={`/fees-and-payment?ref=${encodeURIComponent(referenceNumber)}`}
                variant="accent"
              >
                Proceed to Fees &amp; Payment
              </LinkButton>
              <LinkButton to="/programs" variant="secondary">
                Browse Programmes
              </LinkButton>
            </div>
          </Card>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
