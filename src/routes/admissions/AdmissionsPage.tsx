import { SITE_CONFIG } from '@/src/content/site';
import { ACTIVE_LEVELS, LEVEL_META, PROGRAMS } from '@/src/content/programs';
import { formatNGN } from '@/src/lib/format';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';

export function Component() {
  return (
    <>
      <PageMeta
        title="Admissions Guide | Apply to PFBCI Bible College Lagos"
        description="Learn how to apply to Pillars of Fire Bible College International, general entry requirements, study durations, online and on-campus study modes, and key admissions information."
        path="/admissions"
        keywords={[
          'Bible college admissions Lagos',
          'Christian college application Nigeria',
          'online Bible college admissions',
          'ministry training entry requirements',
          'PFBCI application process',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/admissions', 'Admissions Guide', 'How to apply to PFBCI — entry requirements, study durations, online and on-campus study modes, and key admissions information.')} />

      <PageHero
        eyebrow="Admissions"
        title="How to Join Pillars of Fire Bible College International"
        description="Clear entry guidelines, programme durations, and flexible online or Lagos on-campus options for prospective students."
        breadcrumbs={[{ label: 'Admissions' }]}
        actions={
          <LinkButton to="/apply" variant="accent" size="lg">
            Start Online Application
          </LinkButton>
        }
      />

      {/* 4 Application Steps */}
      <PageSection variant="surface">
        <SectionHeader
          eyebrow="Step-by-Step"
          title="Admissions Process"
          description="Our admissions process is designed for straightforward submission from anywhere in the world."
        />
        <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.howToApply.map((step) => (
            <li
              key={step.step}
              className="rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border)] p-5"
            >
              <p className="text-2xl font-bold text-[var(--color-primary)] tabular-nums">
                {step.step}
              </p>
              <h3 className="mt-2 text-base font-bold text-[var(--color-ink)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </PageSection>

      {/* Duration Table */}
      <PageSection variant="canvas">
        <SectionHeader
          eyebrow="Academic Structure"
          title="Programme Levels and Study Durations"
          description={SITE_CONFIG.admissions.note}
        />

        <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          <table className="w-full text-left border-collapse">
            <caption className="visually-hidden">
              PFBCI programme levels, durations, available tracks, and study modes
            </caption>
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                  <th scope="col" className="px-5 py-3.5">Level</th>
                  <th scope="col" className="px-5 py-3.5">Duration</th>
                  <th scope="col" className="px-5 py-3.5">Programmes</th>
                  <th scope="col" className="px-5 py-3.5">Study Mode</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Form Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-sm">
                {ACTIVE_LEVELS.map((lvl) => {
                  const count = PROGRAMS.filter((p) => p.level === lvl.id).length;
                  return (
                    <tr key={lvl.id} className="hover:bg-[var(--color-bg-canvas)]">
                      <th scope="row" className="px-5 py-4 font-bold text-[var(--color-ink)]">
                        {lvl.label}
                      </th>
                      <td className="px-5 py-4 tabular-nums text-[var(--color-ink-muted)]">
                        {lvl.durationLabel}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[var(--color-ink-muted)]">
                        {count} tracks
                      </td>
                      <td className="px-5 py-4 text-[var(--color-ink-muted)]">
                        Online &amp; On-Campus (Lagos)
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-[var(--color-primary)] tabular-nums">
                        {formatNGN(lvl.formFeeNGN)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[var(--color-ink-muted)] leading-relaxed">
            <strong className="text-[var(--color-ink)]">Certificate Form Fee:</strong>{' '}
            <span className="tabular-nums font-semibold text-[var(--color-primary)]">
              {formatNGN(LEVEL_META.certificate.formFeeNGN)}
            </span>{' '}
            for short-term Certificate intakes (details confirmed via Admissions). Full programme tuition is separate from the application form fee.
          </p>
      </PageSection>

      {/* General Requirements & Important Dates */}
      <PageSection variant="subtle">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-7" padding="lg">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">
              General Entry Requirements
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Specific prior qualifications vary by level (Diploma through PhD). All applicants should prepare:
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {SITE_CONFIG.admissions.generalRequirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="text-[var(--color-accent)] font-bold">
                    ·
                  </span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="lg:col-span-5 space-y-5">
            <Card padding="lg">
              <h2 className="text-xl font-bold text-[var(--color-ink)]">
                Important Dates &amp; Intakes
              </h2>
              <dl className="mt-4 space-y-4">
                {SITE_CONFIG.admissions.importantDates.map((item) => (
                  <div key={item.label} className="pb-3 border-b border-[var(--color-border)] last:border-b-0 last:pb-0">
                    <dt className="text-sm font-semibold text-[var(--color-primary)]">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>

            <Card padding="lg" pattern="dark" className="bg-[var(--color-bg-navy)] text-white">
              <h2 className="text-lg font-bold text-white">Ready to Submit?</h2>
              <p className="mt-2 text-sm text-blue-100/90">
                Complete your application online in 4 clear steps and receive your PFBCI reference number immediately.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <LinkButton to="/apply" variant="accent">
                  Apply Now
                </LinkButton>
                <LinkButton to="/online-learning" variant="inverse">
                  Online vs On-Campus
                </LinkButton>
              </div>
            </Card>
          </div>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
