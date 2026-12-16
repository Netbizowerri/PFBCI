import { useState } from 'react';
import { Award, User } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { GOVERNING_COUNCIL } from '@/src/content/leadership';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';

function CouncilPortrait({ src, alt, name }: { src: string; alt: string; name: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="aspect-[4/5] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          width={400}
          height={500}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EAF1FE] to-[#DCE8FD] p-4 text-center">
          <User className="size-8 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[var(--color-ink)]">{name}</span>
        </div>
      )}
    </div>
  );
}

export function Component() {
  return (
    <>
      <PageMeta
        title="About Pillars of Fire Bible College International | Lagos, Nigeria"
        description="Learn about Pillars of Fire Bible College International (PFBCI) in Egan Igando, Lagos — our history, vision, mission, leadership, CAC registration (RC 7031485), ICAN accreditation, and core values."
        path="/about"
        keywords={[
          'About PFBCI',
          'Bible college Lagos Nigeria',
          'Christian college history',
          'ICAN accredited college',
          'CAC registered college Nigeria',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/about', 'About Pillars of Fire Bible College International', 'Institutional profile of PFBCI — history, vision, mission, leadership, CAC registration, and ICAN accreditation.')} />

      <PageHero
        eyebrow="Institutional Profile"
        title="About Pillars of Fire Bible College International"
        description="Equipping believers, pastors, and Christian leaders in Nigeria and across the diaspora through sound Biblical teaching and practical ministry training."
        breadcrumbs={[{ label: 'About' }]}
      />

      {/* History & Overview */}
      <PageSection variant="surface">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <SectionHeader
              eyebrow="Who We Are"
              title="Biblical Scholarship & Ministerial Formation"
            />
            {SITE_CONFIG.aboutOverview.map((paragraph, idx) => (
              <p key={idx} className="text-base text-[var(--color-ink-muted)] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <Card padding="md" className="bg-[var(--color-bg-canvas)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                Our Vision
              </p>
              <p className="mt-2 text-sm sm:text-base text-[var(--color-ink)] font-medium leading-relaxed">
                {SITE_CONFIG.vision}
              </p>
            </Card>
            <Card padding="md" className="bg-[var(--color-bg-canvas)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                Our Mission
              </p>
              <p className="mt-2 text-sm sm:text-base text-[var(--color-ink)] font-medium leading-relaxed">
                {SITE_CONFIG.mission}
              </p>
            </Card>
            <Card padding="md" pattern="dark" className="bg-[var(--color-bg-navy)] text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                College Motto · {SITE_CONFIG.motto.reference}
              </p>
              <blockquote className="mt-2 text-sm sm:text-base text-blue-50 leading-relaxed">
                “{SITE_CONFIG.motto.verse}”
              </blockquote>
            </Card>
          </div>
        </div>
      </PageSection>

      {/* Core Values */}
      <PageSection variant="canvas">
        <SectionHeader
          eyebrow="Core Values"
          title="Pillars Shaping Every Graduate"
          description="Derived directly from our college mission, these five commitments guide classroom teaching, mentorship, and student conduct."
        />
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SITE_CONFIG.coreValues.map((value, idx) => (
            <Card key={value.title}>
              <p className="text-xs font-bold text-[var(--color-accent)] tabular-nums">
                0{idx + 1}
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-[var(--color-ink)]">
                {value.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {value.description}
              </p>
            </Card>
          ))}
        </div>
      </PageSection>

      {/* College Governing Council */}
      <PageSection variant="subtle">
        <SectionHeader
          eyebrow="Governance & Oversight"
          title="College Governing Council"
          description="Guided by seasoned theological educators, pastors, and administrators committed to raising faithful workmen."
        />
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GOVERNING_COUNCIL.map((member) => (
            <article
              key={member.name}
              className="flex flex-col overflow-hidden rounded-xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-card)]"
            >
              <CouncilPortrait src={member.image} alt={member.imageAlt} name={member.name} />
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                  {member.role}
                </p>
                <h3 className="mt-1.5 text-base font-bold text-[var(--color-ink)] leading-snug">
                  {member.name}
                </h3>
                {member.credentials ? (
                  <p className="mt-0.5 text-xs font-medium text-[var(--color-primary)]">
                    {member.credentials}
                  </p>
                ) : null}
                <p className="mt-2.5 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                  {member.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <LinkButton to="/president" variant="primary">
            Read the President&apos;s Welcome Address
          </LinkButton>
        </div>
      </PageSection>

      {/* Registration, Accreditation & Campus */}
      <PageSection variant="surface">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Legal Registration
            </p>
            <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">
              {AFFILIATIONS_CONTENT.registration.name}
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {AFFILIATIONS_CONTENT.registration.statement}
            </p>
          </Card>

          <Card>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Accreditation
            </p>
            <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">
              {AFFILIATIONS_CONTENT.accreditation.name}
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {AFFILIATIONS_CONTENT.accreditation.statement}
            </p>
          </Card>

          <Card>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              Lagos Campus
            </p>
            <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">
              Egan Igando, Lagos
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {SITE_CONFIG.address}
            </p>
            <a
              href={SITE_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)]"
            >
              Open campus directions →
            </a>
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
