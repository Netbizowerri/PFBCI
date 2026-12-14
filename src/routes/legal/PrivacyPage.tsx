import { SITE_CONFIG } from '@/src/content/site';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';

export function Component() {
  return (
    <>
      <PageMeta
        title="Privacy Policy"
        description="Privacy policy explaining how Pillars of Fire Bible College International handles admissions, enquiry, payment confirmation, and certificate request data via Formspree."
        path="/privacy"
      />

      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description={`How ${SITE_CONFIG.name} collects, uses, and protects your personal information.`}
        breadcrumbs={[{ label: 'Privacy Policy' }]}
      />

      <PageSection variant="surface">
        <div className="max-w-3xl space-y-6 text-base text-[var(--color-ink-muted)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">1. Who We Are</h2>
            <p>
              {SITE_CONFIG.name} (PFBCI) is a Christian theological and ministerial training institution registered with the Corporate Affairs Commission of Nigeria ({SITE_CONFIG.registration.number}), located at {SITE_CONFIG.address}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">2. Information We Collect</h2>
            <p>
              When you submit an application, general enquiry, payment confirmation, newsletter signup, or certificate request on this website, we collect only the details you enter in the form (such as your name, contact details, chosen programme, and ministerial background).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">3. Form Processing via Formspree</h2>
            <p>
              All forms on this website are transmitted securely over HTTPS and processed by <strong>Formspree</strong> (<code className="text-sm">formspree.io</code>) solely to deliver your submission to the PFBCI Admissions and Administrative Offices and to send confirmation replies. We do not sell, rent, or trade your personal data to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">4. Draft Storage &amp; Optional Analytics</h2>
            <p>
              To avoid losing your progress while completing our multi-step application form, draft inputs are temporarily saved in your browser&apos;s <code className="text-sm">sessionStorage</code> and cleared upon submission. Optional privacy-friendly analytics run only if you accept the consent notice.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">5. Your Rights &amp; Contact</h2>
            <p>
              You may request access to, correction of, or deletion of your submitted admissions records by emailing{' '}
              <a
                href={`mailto:${SITE_CONFIG.contact.admissionsEmail}`}
                className="text-[var(--color-primary)] font-semibold hover:underline"
              >
                {SITE_CONFIG.contact.admissionsEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
