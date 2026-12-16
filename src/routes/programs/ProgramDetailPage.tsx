import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Globe } from 'lucide-react';
import {
  formatDuration,
  getProgramBySlug,
  getProgramsByLevel,
  LEVEL_META,
} from '@/src/content/programs';
import { SITE_CONFIG } from '@/src/content/site';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  JsonLd,
  PageMeta,
} from '@/src/lib/seo';
import { formatNGN } from '@/src/lib/format';
import { trackEvent } from '@/src/lib/analytics';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { ProgramCard } from '@/src/components/sections/ProgramCard';
import { NotFoundView } from '@/src/routes/not-found/NotFoundPage';

export function Component() {
  const { slug } = useParams<{ slug: string }>();
  const program = slug ? getProgramBySlug(slug) : undefined;

  useEffect(() => {
    if (program) {
      trackEvent('program_view', { slug: program.slug, level: program.level });
    }
  }, [program]);

  if (!program) {
    return <NotFoundView />;
  }

  const levelInfo = LEVEL_META[program.level];
  const relatedPrograms = getProgramsByLevel(program.level)
    .filter((item) => item.slug !== program.slug)
    .slice(0, 3);

  return (
    <>
      <PageMeta
        title={`${program.title} | PFBCI Bible College Lagos`}
        description={`${program.title} (${formatDuration(program.durationMonths)}) at Pillars of Fire Bible College International, Lagos — online and on-campus. ${program.summary}`}
        path={`/programs/${program.slug}`}
        keywords={[
          program.title,
          'Bible college programme Lagos',
          'Christian college course Nigeria',
          'theological study Lagos',
          'ministry training programme',
          'PFBCI',
        ]}
      />
      <JsonLd data={buildCourseJsonLd(program)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Programmes', path: '/programs' },
          { name: program.title, path: `/programs/${program.slug}` },
        ])}
      />

      <PageHero
        eyebrow={`${levelInfo.label} Track · ${formatDuration(program.durationMonths)}`}
        title={program.title}
        description={program.summary}
        breadcrumbs={[
          { label: 'Programmes', to: '/programs' },
          { label: levelInfo.label, to: `/programs?level=${program.level}` },
          { label: program.shortTitle },
        ]}
        actions={
          <>
            <LinkButton to={`/apply?program=${program.slug}`} variant="accent" size="lg">
              <span>Apply for This Programme</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </LinkButton>
            <LinkButton to="/fees-and-payment" variant="inverse" size="lg">
              Fees &amp; Transfer Details
            </LinkButton>
          </>
        }
      />

      <PageSection variant="canvas" className="pb-24 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Curriculum Details */}
          <div className="lg:col-span-8 space-y-6">
            <Card padding="lg">
              <h2 className="text-xl font-bold text-[var(--color-ink)]">
                Learning Outcomes
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                Graduates of the {program.title} are equipped to:
              </p>
              <ul className="mt-4 space-y-3">
                {program.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                    <CheckCircle2 className="size-5 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="lg">
              <h2 className="text-xl font-bold text-[var(--color-ink)]">
                Sample Course Areas
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                Illustrative core areas covered during the {formatDuration(program.durationMonths).toLowerCase()} study track (exact module syllabus issued upon orientation):
              </p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {program.sampleCourses.map((course, idx) => (
                  <li
                    key={course}
                    className="rounded-lg bg-[var(--color-bg-canvas)] border border-[var(--color-border)] p-4 text-sm font-medium text-[var(--color-ink)]"
                  >
                    <span className="block text-xs font-semibold text-[var(--color-accent)] tabular-nums mb-1">
                      Module 0{idx + 1}
                    </span>
                    {course}
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="lg">
              <h2 className="text-xl font-bold text-[var(--color-ink)]">
                Entry Requirements
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                {program.entryRequirements.map((req) => (
                  <li key={req} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="text-[var(--color-accent)] font-bold">
                      ·
                    </span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Right Sidebar Summary */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <Card padding="lg">
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Programme Key Facts
              </h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3 pb-3 border-b border-[var(--color-border)]">
                  <Clock className="size-4 shrink-0 text-[var(--color-primary)] mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      Duration
                    </dt>
                    <dd className="font-semibold text-[var(--color-ink)] tabular-nums">
                      {formatDuration(program.durationMonths)}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 pb-3 border-b border-[var(--color-border)]">
                  <Globe className="size-4 shrink-0 text-[var(--color-primary)] mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      Study Mode
                    </dt>
                    <dd className="font-semibold text-[var(--color-ink)]">
                      Online &amp; On-Campus (Lagos)
                    </dd>
                  </div>
                </div>

                <div className="pb-3 border-b border-[var(--color-border)]">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Application Form Fee
                  </dt>
                  <dd className="mt-1 font-bold text-[var(--color-primary)] tabular-nums">
                    {formatNGN(levelInfo.formFeeNGN)}
                  </dd>
                </div>

                <div className="pb-3 border-b border-[var(--color-border)]">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Tuition Schedule
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--color-ink)] tabular-nums">
                    {typeof program.tuitionNGN === 'number'
                      ? formatNGN(program.tuitionNGN)
                      : 'Contact Admissions for current fees'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                    Qualification Note
                  </dt>
                  <dd className="mt-1 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                    {AFFILIATIONS_CONTENT.integrityNote} {SITE_CONFIG.admissions.note}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-2.5">
                <LinkButton
                  to={`/apply?program=${program.slug}`}
                  variant="accent"
                  className="w-full"
                >
                  Apply for This Programme
                </LinkButton>
                <LinkButton to="/contact" variant="secondary" className="w-full">
                  Ask Admissions a Question
                </LinkButton>
              </div>
            </Card>
          </aside>
        </div>

        {/* Related Programmes */}
        {relatedPrograms.length > 0 ? (
          <div className="mt-16 pt-12 border-t border-[var(--color-border)]">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                More {levelInfo.label} Programmes
              </h2>
              <Link
                to={`/programs?level=${program.level}`}
                className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] whitespace-nowrap"
              >
                View all {levelInfo.label} →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedPrograms.map((item) => (
                <ProgramCard key={item.slug} program={item} />
              ))}
            </div>
          </div>
        ) : null}
      </PageSection>

      {/* Mobile Sticky Bottom Apply Bar (compact 60px, well under 15% mobile height cap) */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[var(--color-border)] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--color-ink)] truncate">{program.title}</p>
          <p className="text-[11px] text-[var(--color-ink-subtle)] tabular-nums">
            {formatDuration(program.durationMonths)}
          </p>
        </div>
        <LinkButton to={`/apply?program=${program.slug}`} variant="accent" className="py-2 px-4 min-h-[40px] text-xs">
          Apply Now
        </LinkButton>
      </div>
    </>
  );
}

export default Component;
