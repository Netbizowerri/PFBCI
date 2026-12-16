import { Award } from 'lucide-react';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import { SITE_CONFIG } from '@/src/content/site';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { HeroPattern } from '@/src/components/ui/HeroPattern';

export function Component() {
  const affiliatedPartners = AFFILIATIONS_CONTENT.partners.filter(
    (p) => p.relationship === 'Affiliated Institution',
  );
  const representativePartners = AFFILIATIONS_CONTENT.partners.filter(
    (p) => p.relationship === 'Official Representative',
  );

  return (
    <>
      <PageMeta
        title="Affiliations & Accreditation | PFBCI Bible College Lagos"
        description="Explore Pillars of Fire Bible College International's international university affiliations, official representations, ICAN accreditation, and certificate request policy."
        path="/affiliations"
        keywords={[
          'Bible college accreditation Nigeria',
          'Christian college affiliations Lagos',
          'ICAN accredited college',
          'affiliated theological institutions Nigeria',
          'PFBCI accreditation',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/affiliations', 'Affiliations & Accreditation', 'International university affiliations, official representations, ICAN accreditation, and certificate request policy of PFBCI.')} />

      <PageHero
        eyebrow="Global Partnerships & Recognition"
        title="Affiliations & Accreditation"
        description="Connecting faith-based ministerial education in Lagos with international Christian universities and accrediting networks."
        breadcrumbs={[{ label: 'Affiliations' }]}
        actions={
          <LinkButton to="/request-certificate" variant="accent" size="lg">
            Request Affiliated Certificate
          </LinkButton>
        }
      />

      {/* Certificate Policy Notice */}
      <PageSection variant="surface">
        <div className="relative overflow-hidden rounded-xl bg-[var(--color-bg-subtle)] border border-[var(--color-border-strong)] p-6 sm:p-8">
          <HeroPattern tone="light" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                Certificate Issuance Policy
              </p>
              <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                {AFFILIATIONS_CONTENT.certificatePolicy}
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {AFFILIATIONS_CONTENT.integrityNote}
              </p>
            </div>
            <LinkButton to="/request-certificate" variant="primary" className="self-start md:self-center">
              Request Certificate
            </LinkButton>
          </div>
        </div>
      </PageSection>

      {/* Affiliated Universities */}
      <PageSection variant="canvas">
        <SectionHeader
          eyebrow="Partner Universities & Colleges"
          title="Affiliated Institutions"
          description="International theological institutions affiliated with Pillars of Fire Bible College International."
        />
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {affiliatedPartners.map((partner) => (
            <Card key={partner.id} padding="lg">
              <p className="text-xs font-semibold text-[var(--color-primary)]">
                {partner.relationship} · {partner.location}
              </p>
              <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">
                {partner.name}
              </h3>
              <p className="mt-2.5 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {partner.summary}
              </p>
            </Card>
          ))}
        </div>

        {/* Official Representative Of */}
        <div className="mt-14">
          <SectionHeader
            eyebrow="Official Representation"
            title="Official Representative Of"
            description="PFBCI serves as an official representative for the following international theological and church management institutions."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {representativePartners.map((partner) => (
              <Card key={partner.id} padding="lg" className="bg-white">
                <p className="text-xs font-semibold text-[var(--color-accent)]">
                  {partner.relationship} · {partner.location}
                </p>
                <h3 className="mt-2 text-xl font-bold text-[var(--color-ink)]">
                  {partner.name}
                </h3>
                <p className="mt-2.5 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {partner.summary}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </PageSection>

      {/* Accreditation & CAC Registration */}
      <PageSection variant="subtle">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card padding="lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Christian Accreditation
            </p>
            <h2 className="mt-2 text-xl font-bold text-[var(--color-ink)]">
              {AFFILIATIONS_CONTENT.accreditation.name}
            </h2>
            <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {AFFILIATIONS_CONTENT.accreditation.statement}
            </p>
          </Card>

          <Card padding="lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Corporate Registration
            </p>
            <h2 className="mt-2 text-xl font-bold text-[var(--color-ink)]">
              {AFFILIATIONS_CONTENT.registration.name} ({AFFILIATIONS_CONTENT.registration.rcNumber})
            </h2>
            <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {AFFILIATIONS_CONTENT.registration.statement}
            </p>
          </Card>
        </div>

        <Card
          padding="lg"
          pattern="dark"
          className="mt-8 bg-[var(--color-bg-navy)] text-white border-white/10"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-300">
                <Award className="size-4 shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.honoraryAward.eyebrow}</span>
              </p>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white leading-snug">
                {SITE_CONFIG.honoraryAward.title}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-blue-100/90 leading-relaxed">
                {SITE_CONFIG.honoraryAward.statement}
              </p>
              <p className="mt-2 text-xs text-blue-200/85 leading-relaxed">
                {SITE_CONFIG.honoraryAward.note}
              </p>
            </div>
            <LinkButton
              to="/honorary-awards"
              variant="accent"
              size="lg"
              className="self-start md:self-center"
            >
              Explore Awards &amp; Inductions
            </LinkButton>
          </div>
        </Card>
      </PageSection>
    </>
  );
}

export default Component;
