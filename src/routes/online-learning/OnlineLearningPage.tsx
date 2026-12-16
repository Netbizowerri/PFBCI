import { SITE_CONFIG } from '@/src/content/site';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';

export function Component() {
  const { onlineLearning } = SITE_CONFIG;

  return (
    <>
      <PageMeta
        title="Online & On-Campus Learning | PFBCI Bible College"
        description="Compare online distance study for diaspora and working ministers with on-campus lectures at Pillars of Fire Bible College International in Egan Igando, Lagos."
        path="/online-learning"
        keywords={[
          'online Bible college Nigeria',
          'online theology school Lagos',
          'distance learning Bible college',
          'online ministerial training Nigeria',
          'PFBCI online learning',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/online-learning', 'Online & On-Campus Learning', 'Compare online distance study for diaspora and working ministers with on-campus lectures at PFBCI in Lagos, Nigeria.')} />

      <PageHero
        eyebrow="Study Modes"
        title="Online & On-Campus Learning"
        description="Study from anywhere in the world or join fellow students in person at our Lagos campus—with the same curriculum, mentorship, and duration."
        breadcrumbs={[{ label: 'Online Learning' }]}
        actions={
          <LinkButton to="/apply" variant="accent" size="lg">
            Apply for Online or Campus Study
          </LinkButton>
        }
      />

      {/* How Online Classes Work */}
      <PageSection variant="surface">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <SectionHeader
              eyebrow="Flexible Formation"
              title="How Online Study Works at PFBCI"
              description={onlineLearning.overview}
            />
            <div className="space-y-4 pt-2">
              {onlineLearning.howItWorks.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border)] p-4"
                >
                  <p className="text-xs font-bold text-[var(--color-accent)] tabular-nums">
                    0{idx + 1}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[var(--color-ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] aspect-video">
              <img
                src={onlineLearning.image}
                alt={onlineLearning.imageAlt}
                width={1280}
                height={720}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </PageSection>

      {/* Responsive Comparison Table */}
      <PageSection variant="canvas">
        <SectionHeader
          eyebrow="Side-by-Side Comparison"
          title="Online Study vs. Lagos On-Campus"
          description="Both pathways share identical academic standards, faculty oversight, and graduation eligibility."
        />
        <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
          <table className="w-full text-left border-collapse">
            <caption className="visually-hidden">
              Comparison between PFBCI Online and On-Campus study modes
            </caption>
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                <th scope="col" className="px-5 py-3.5">Aspect</th>
                <th scope="col" className="px-5 py-3.5">Online Study (Global)</th>
                <th scope="col" className="px-5 py-3.5">On-Campus (Lagos)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-sm">
              {onlineLearning.comparison.map((row) => (
                <tr key={row.feature} className="hover:bg-[var(--color-bg-canvas)]">
                  <th scope="row" className="px-5 py-4 font-bold text-[var(--color-ink)]">
                    {row.feature}
                  </th>
                  <td className="px-5 py-4 text-[var(--color-ink-muted)]">{row.online}</td>
                  <td className="px-5 py-4 text-[var(--color-ink-muted)]">{row.onCampus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageSection>

      {/* Technical Requirements & CTA */}
      <PageSection variant="subtle">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Card className="lg:col-span-7" padding="lg">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">
              Technical Requirements for Online Students
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {onlineLearning.technicalRequirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="text-[var(--color-primary)] font-bold">
                    ·
                  </span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-5 bg-[var(--color-bg-navy)] text-white" padding="lg" pattern="dark">
            <h2 className="text-xl font-bold text-white">
              Ready to Join from Anywhere?
            </h2>
            <p className="mt-2 text-sm text-blue-100/90 leading-relaxed">
              Select your preferred study mode directly inside the online application form.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to="/apply" variant="accent">
                Apply Now
              </LinkButton>
              <LinkButton to="/programs" variant="inverse">
                View Programmes
              </LinkButton>
            </div>
          </Card>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
