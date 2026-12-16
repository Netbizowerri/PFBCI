import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { contactSchema, type ContactFormValues } from '@/src/forms/schemas';
import { useFormspreeAction, SubmitStatusButton } from '@/src/forms/useFormspree';
import { buildWhatsAppUrl } from '@/src/lib/format';
import { trackEvent } from '@/src/lib/analytics';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { HoneypotField, SelectField, TextareaField, TextField } from '@/src/components/ui/Field';

const SUBJECT_OPTIONS = [
  'Programme & Admissions Enquiry',
  'Honorary Award & Induction',
  'Tuition Fees & Payment Schedule',
  'Online & Diaspora Study',
  'Church / Group Sponsorship',
  'Affiliated University Certificates',
  'General Enquiry',
];

export function Component() {
  const [searchParams] = useSearchParams();
  const requestedSubject = searchParams.get('subject');
  const initialSubject =
    requestedSubject && SUBJECT_OPTIONS.includes(requestedSubject)
      ? requestedSubject
      : SUBJECT_OPTIONS[0];

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    phone: '',
    subject: initialSubject,
    message: '',
    _gotcha: '',
  });

  const { state, formAction } = useFormspreeAction<ContactFormValues>({
    endpoint: 'contact',
    schema: contactSchema,
    buildSubject: (v) => `New Enquiry: ${v.subject} | ${v.name}`,
    getReplyTo: (v) => v.email,
    onSuccess: (v) => {
      trackEvent('contact_submit', { subject: v.subject });
    },
  });

  const update = <K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <PageMeta
        title="Contact Admissions | PFBCI Bible College Lagos"
        description="Contact Pillars of Fire Bible College International in Egan Igando, Lagos via online enquiry form, email, phone, or WhatsApp."
        path="/contact"
        keywords={[
          'contact Bible college Lagos',
          'Christian college admissions office Nigeria',
          'PFBCI admissions contact',
          'Bible college enquiry form Nigeria',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/contact', 'Contact Admissions', 'Contact PFBCI Admissions Office in Egan Igando, Lagos via online enquiry form, email, phone, or WhatsApp.')} />

      <PageHero
        eyebrow="Get in Touch"
        title="Contact Admissions & Administration"
        description="Have questions about a programme, tuition schedule, church sponsorship, or online study? Reach our Lagos office directly."
        breadcrumbs={[{ label: 'Contact' }]}
      />

      <PageSection variant="canvas">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Campus & Direct Contact Card */}
          <div className="lg:col-span-5 space-y-5">
            <Card padding="lg">
              <h2 className="text-xl font-bold text-[var(--color-ink)]">
                Campus &amp; Office Details
              </h2>
              <div className="mt-5 space-y-4 text-sm text-[var(--color-ink-muted)]">
                <div className="flex items-start gap-3">
                  <MapPin className="size-5 shrink-0 text-[var(--color-accent)] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Campus Address</p>
                    <p className="mt-0.5 leading-relaxed">{SITE_CONFIG.address}</p>
                    <a
                      href={SITE_CONFIG.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)]"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-[var(--color-border)]">
                  <Mail className="size-5 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Email</p>
                    <a
                      href={`mailto:${SITE_CONFIG.contact.admissionsEmail}`}
                      className="mt-0.5 block text-[var(--color-primary)] hover:underline break-all"
                    >
                      {SITE_CONFIG.contact.admissionsEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-[var(--color-border)]">
                  <Globe className="size-5 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Website</p>
                    <a
                      href={SITE_CONFIG.siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1.5 text-[var(--color-primary)] hover:underline break-all"
                    >
                      <span>{SITE_CONFIG.websiteDisplay}</span>
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-[var(--color-border)]">
                  <Phone className="size-5 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Telephone</p>
                    <a href={SITE_CONFIG.contact.phoneHref} className="mt-0.5 block hover:text-[var(--color-primary)]">
                      {SITE_CONFIG.contact.phoneDisplay}
                    </a>
                    <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">
                      Office Hours: {SITE_CONFIG.contact.officeHours}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-[var(--color-border)]">
                  <MessageCircle className="size-5 shrink-0 text-[#15803D] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">WhatsApp Desk</p>
                    <p className="mt-0.5 text-[var(--color-ink-muted)] tabular-nums">
                      {SITE_CONFIG.contact.whatsappDisplay}
                    </p>
                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:underline"
                    >
                      <span>Start a WhatsApp Conversation</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </Card>

            <Card padding="md" id="contact-socials">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--color-ink)]">
                Official Channels
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                {SITE_CONFIG.contact.socials.map((soc) => (
                  <li key={soc.href}>
                    <a
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] hover:underline underline-offset-4 transition-colors"
                    >
                      <span>{soc.label}</span>
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card padding="lg">
              <SectionHeader
                eyebrow="Send a Message"
                title="Enquiry Form"
                description="Our Admissions Office responds to enquiries by email or WhatsApp."
              />

              {state.status === 'success' ? (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-tint)] p-6 flex items-start gap-3"
                >
                  <CheckCircle2 className="size-6 shrink-0 text-[var(--color-success)] mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      Enquiry Delivered
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      {state.message} A member of our Admissions team will reply to {values.email}.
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

                  <TextField
                    label="Full name"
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

                  <SelectField
                    label="Enquiry subject"
                    name="subject"
                    required
                    value={values.subject}
                    onChange={(e) => update('subject', e.target.value)}
                    error={state.fieldErrors.subject}
                  >
                    {SUBJECT_OPTIONS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </SelectField>

                  <TextareaField
                    label="Your message"
                    name="message"
                    rows={5}
                    required
                    value={values.message}
                    onChange={(e) => update('message', e.target.value)}
                    error={state.fieldErrors.message}
                  />

                  <SubmitStatusButton idleLabel="Send Message" pendingLabel="Sending Message..." />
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
