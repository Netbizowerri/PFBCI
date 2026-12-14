import { SITE_CONFIG } from '@/src/content/site';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';

export function Component() {
  return (
    <>
      <PageMeta
        title="Terms of Use"
        description="Terms governing admissions applications, tuition bank transfers, academic participation, and affiliated certificate requests at Pillars of Fire Bible College International."
        path="/terms"
      />

      <PageHero
        eyebrow="Legal"
        title="Terms of Use"
        description={`Institutional guidelines for prospective students, applicants, and visitors to ${SITE_CONFIG.name}.`}
        breadcrumbs={[{ label: 'Terms of Use' }]}
      />

      <PageSection variant="surface">
        <div className="max-w-3xl space-y-6 text-base text-[var(--color-ink-muted)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">1. Faith-Based Ministerial Training</h2>
            <p>
              Programmes offered by {SITE_CONFIG.name} are faith-based theological and ministerial qualifications designed for Christian ministry, pastoral service, and church leadership. They are accredited by the {SITE_CONFIG.accreditation.body} and are distinct from secular degrees regulated by national university commissions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">2. Admissions &amp; Accuracy of Information</h2>
            <p>
              Applicants confirm that all academic, personal, and pastoral reference details submitted through the application portal are truthful. Enrolment is subject to verification of supporting credentials emailed to the Admissions Office.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">3. Tuition Transfers</h2>
            <p>
              {SITE_CONFIG.bankDetails.scamNotice} Official transfers must be made to {SITE_CONFIG.bankDetails.bankName} (Account Name: {SITE_CONFIG.bankDetails.accountName}, Account Number: {SITE_CONFIG.bankDetails.accountNumber}) and confirmed through our Payment Confirmation form.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">4. Affiliated University Certificates</h2>
            <p>{AFFILIATIONS_CONTENT.certificatePolicy}</p>
          </section>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
