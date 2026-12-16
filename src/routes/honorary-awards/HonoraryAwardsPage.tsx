import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { contactSchema, type ContactFormValues } from '@/src/forms/schemas';
import { useFormspreeAction, SubmitStatusButton } from '@/src/forms/useFormspree';
import { buildWhatsAppUrl } from '@/src/lib/format';
import { trackEvent } from '@/src/lib/analytics';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { HoneypotField, TextareaField, TextField } from '@/src/components/ui/Field';

export function Component() {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    phone: '',
    subject: 'Honorary Award & Induction',
    message: '',
    _gotcha: '',
  });

  const { state, formAction } = useFormspreeAction<ContactFormValues>({
    endpoint: 'contact',
    schema: contactSchema,
    buildSubject: (v) => `Honorary Award & Induction Enquiry | ${v.name}`,
    getReplyTo: (v) => v.email,
    onSuccess: () => {
      trackEvent('contact_submit', { subject: 'Honorary Award & Induction' });
    },
  });

  const update = <K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <PageMeta
        title="Honorary Awards & Inductions | PFBCI Bible College Lagos"
        description="Learn about Pillars of Fire Bible College International Honorary Awards & Inductions, honouring worthy ministers of God and distinguished sons and daughters of society."
        path="/honorary-awards"
        keywords={[
          'honorary awards Bible college Nigeria',
          'Christian college honorary degree Lagos',
          'ministerial recognition PFBCI',
          'honorary induction theology college',
        ]}
      />

      <PageHero
        eyebrow={SITE_CONFIG.honoraryAward.eyebrow}
        title="Honorary Awards & Inductions"
        description={SITE_CONFIG.honoraryAward.statement}
        breadcrumbs={[{ label: 'Honorary Awards & Inductions' }]}
        actions={
          <>
            <a
              href="#nomination-form"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-6 py-3 min-h-[48px] text-sm sm:text-base font-semibold whitespace-nowrap transition-colors"
            >
              <span>Submit Nomination or Enquiry</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
            <LinkButton to="/affiliations" variant="inverse" size="lg">
              View Affiliations &amp; Recognition
            </LinkButton>
          </>
        }
      />

      {/* Recognition Tracks */}
      <PageSection variant="surface">
        <SectionHeader
          eyebrow="Who We Honour"
          title="Two Distinguished Pathways of Recognition"
          description={SITE_CONFIG.honoraryAward.note}
        />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SITE_CONFIG.honoraryAward.tracks.map((track, idx) => (
            <Card key={track.title} padding="lg" className="bg-[var(--color-bg-canvas)] flex flex-col justify-between">
              <div>
                <div className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--color-bg-subtle)] text-[var(--color-primary)] border border-[var(--color-border)]">
                  {idx === 0 ? (
                    <Award className="size-5" aria-hidden="true" />
                  ) : (
                    <Users className="size-5 text-[var(--color-accent)]" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                  {track.subtitle}
                </p>
                <h2 className="mt-1.5 text-xl font-bold text-[var(--color-ink)] leading-snug">
                  {track.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                  {track.description}
                </p>
              </div>

              <ul className="mt-5 pt-5 border-t border-[var(--color-border)] space-y-2.5 text-sm text-[var(--color-ink)]">
                {track.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="size-4 shrink-0 text-[var(--color-primary)] mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </PageSection>

      {/* Review & Induction Process */}
      <PageSection variant="canvas">
        <SectionHeader
          eyebrow="Governing Council Review"
          title="How Honorary Conferment & Induction Works"
          description="Every nomination and self-enquiry undergoes transparent verification by the College Governing Council prior to convocation conferment."
        />

        <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.honoraryAward.processSteps.map((item) => (
            <li
              key={item.step}
              className="rounded-xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5"
            >
              <p className="text-2xl font-bold text-[var(--color-primary)] tabular-nums">
                {item.step}
              </p>
              <h3 className="mt-2 text-base font-bold text-[var(--color-ink)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </PageSection>

      {/* Nomination / Enquiry Form & Direct Council Desk */}
      <PageSection variant="subtle" id="nomination-form">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <Card padding="lg" pattern="dark" className="bg-[var(--color-bg-navy)] text-white border-white/10">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-300">
                <Award className="size-4 shrink-0" aria-hidden="true" />
                <span>Council &amp; Admissions Desk</span>
              </p>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white leading-snug">
                Direct Enquiries for Nominations &amp; Inductions
              </h2>
              <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
                Churches, fellowship bodies, civic groups, or individuals wishing to nominate a candidate or enquire about upcoming convocation inductions may contact our office directly.
              </p>

              <div className="mt-6 pt-5 border-t border-white/15 space-y-3.5 text-sm">
                <a
                  href={`mailto:${SITE_CONFIG.contact.admissionsEmail}`}
                  className="flex items-center gap-2.5 text-blue-50 hover:text-white hover:underline break-all"
                >
                  <Mail className="size-4 shrink-0 text-red-300" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.admissionsEmail}</span>
                </a>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="flex items-center gap-2.5 text-blue-50 hover:text-white tabular-nums"
                >
                  <Phone className="size-4 shrink-0 text-red-300" aria-hidden="true" />
                  <span>{SITE_CONFIG.contact.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Hello PFBCI Admissions Office, I would like to enquire about Honorary Awards & Inductions.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white px-4 py-2.5 text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Council Desk</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card padding="lg">
              <SectionHeader
                eyebrow="Nomination & Enquiry"
                title="Honorary Award & Induction Enquiry Form"
                description="Share your contact information alongside details of the nominee's ministry or societal impact."
              />

              {state.status === 'success' ? (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-tint)] p-6 flex items-start gap-3"
                >
                  <CheckCircle2
                    className="size-6 shrink-0 text-[var(--color-success)] mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      Nomination Enquiry Sent
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      {state.message} Our Admissions &amp; Council office will follow up with you at {values.email}.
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
                      <AlertCircle
                        className="size-5 shrink-0 text-[var(--color-accent)] mt-0.5"
                        aria-hidden="true"
                      />
                      <p>{state.message}</p>
                    </div>
                  ) : null}

                  <TextField
                    label="Your full name (or nominator name)"
                    name="name"
                    autoComplete="name"
                    required
                    value={values.name}
                    onChange={(e) => update('name', e.target.value)}
                    error={state.fieldErrors.name}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                    <TextField
                      label="Phone or WhatsApp number"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      value={values.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      error={state.fieldErrors.phone}
                    />
                  </div>

                  <TextareaField
                    label="Nominee details & impact summary"
                    name="message"
                    rows={5}
                    required
                    hint="Include the nominee's full name, ministry or civic role, years of service, and why they are recommended."
                    value={values.message}
                    onChange={(e) => update('message', e.target.value)}
                    error={state.fieldErrors.message}
                  />

                  <SubmitStatusButton
                    idleLabel="Submit Honorary Enquiry"
                    pendingLabel="Submitting Enquiry..."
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
