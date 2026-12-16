import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import { PROGRAMS } from '@/src/content/programs';
import { certificateRequestSchema, type CertificateRequestValues } from '@/src/forms/schemas';
import { useFormspreeAction, SubmitStatusButton } from '@/src/forms/useFormspree';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { HoneypotField, SelectField, TextareaField, TextField } from '@/src/components/ui/Field';

export function Component() {
  const [values, setValues] = useState<CertificateRequestValues>({
    fullName: '',
    email: '',
    phone: '',
    graduationDetails: '',
    programCompleted: PROGRAMS[0].title,
    affiliatedUniversity: AFFILIATIONS_CONTENT.partners[0].name,
    deliveryAddress: '',
    _gotcha: '',
  });

  const { state, formAction } = useFormspreeAction<CertificateRequestValues>({
    endpoint: 'certificate',
    schema: certificateRequestSchema,
    buildSubject: (v) => `Certificate Request: ${v.affiliatedUniversity} | ${v.fullName}`,
    getReplyTo: (v) => v.email,
  });

  const update = <K extends keyof CertificateRequestValues>(
    field: K,
    value: CertificateRequestValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <PageMeta
        title="Request Affiliated Certificate | PFBCI Bible College"
        description="PFBCI graduates may request a graduation certificate from our international affiliated universities using this official request form."
        path="/request-certificate"
        keywords={[
          'request certificate Bible college Nigeria',
          'Christian college certificate request Lagos',
          'theological certificate affiliated university',
          'PFBCI certificate request',
        ]}
      />

      <PageHero
        eyebrow="Alumni & Graduation Services"
        title="Request an Affiliated University Certificate"
        description={AFFILIATIONS_CONTENT.certificatePolicy}
        breadcrumbs={[
          { label: 'Affiliations', to: '/affiliations' },
          { label: 'Request Certificate' },
        ]}
      />

      <PageSection variant="canvas">
        <div className="mx-auto max-w-2xl">
          <Card padding="lg">
            <SectionHeader
              eyebrow="Graduate Request Form"
              title="Submit Your Certificate Request"
              description="Enter your graduation record, preferred affiliated institution, and postal address for processing."
            />

            {state.status === 'success' ? (
              <div
                role="status"
                className="mt-6 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-tint)] p-6 flex items-start gap-3"
              >
                <CheckCircle2 className="size-6 shrink-0 text-[var(--color-success)] mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-[var(--color-ink)]">
                    Certificate Request Submitted
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    {state.message} Our Registrar will verify your graduation details and write to {values.email} with processing and courier timelines.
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
                  label="Full name (as it should appear on the certificate)"
                  name="fullName"
                  autoComplete="name"
                  required
                  value={values.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  error={state.fieldErrors.fullName}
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

                <TextField
                  label="Matriculation number and graduation year"
                  name="graduationDetails"
                  required
                  hint="e.g. PFBCI/2024/0182 — Graduated November 2024"
                  value={values.graduationDetails}
                  onChange={(e) => update('graduationDetails', e.target.value)}
                  error={state.fieldErrors.graduationDetails}
                />

                <SelectField
                  label="Programme completed at PFBCI"
                  name="programCompleted"
                  required
                  value={values.programCompleted}
                  onChange={(e) => update('programCompleted', e.target.value)}
                  error={state.fieldErrors.programCompleted}
                >
                  {PROGRAMS.map((prog) => (
                    <option key={prog.slug} value={prog.title}>
                      {prog.title}
                    </option>
                  ))}
                </SelectField>

                <SelectField
                  label="Preferred affiliated university / institution"
                  name="affiliatedUniversity"
                  required
                  value={values.affiliatedUniversity}
                  onChange={(e) => update('affiliatedUniversity', e.target.value)}
                  error={state.fieldErrors.affiliatedUniversity}
                >
                  {AFFILIATIONS_CONTENT.partners.map((partner) => (
                    <option key={partner.id} value={partner.name}>
                      {partner.name} ({partner.location})
                    </option>
                  ))}
                </SelectField>

                <TextareaField
                  label="Postal delivery address"
                  name="deliveryAddress"
                  autoComplete="street-address"
                  rows={4}
                  required
                  hint="Include street address, city, state/province, postal code (if applicable), and country."
                  value={values.deliveryAddress}
                  onChange={(e) => update('deliveryAddress', e.target.value)}
                  error={state.fieldErrors.deliveryAddress}
                />

                <SubmitStatusButton
                  idleLabel="Submit Certificate Request"
                  pendingLabel="Submitting Request..."
                />
              </form>
            )}
          </Card>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
