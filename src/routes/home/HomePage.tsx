import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, Camera, CheckCircle2, PlayCircle } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { ACTIVE_LEVELS, PROGRAMS, type Level } from '@/src/content/programs';
import { PRESIDENT_SPEECH } from '@/src/content/leadership';
import { AFFILIATIONS_CONTENT } from '@/src/content/affiliations';
import { FAQ_ITEMS } from '@/src/content/faq';
import { COLLEGE_VIDEOS } from '@/src/content/videos';
import { GALLERY_PHOTOS } from '@/src/content/gallery';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageSection } from '@/src/app/PageLayout';
import { LinkButton } from '@/src/components/ui/Button';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { AccordionGroup } from '@/src/components/ui/Accordion';
import { ProgramCard } from '@/src/components/sections/ProgramCard';
import { VideoShowcaseCard } from '@/src/components/sections/VideoShowcaseCard';
import { Reveal } from '@/src/components/ui/MotionPrimitives';
import { HeroPattern } from '@/src/components/ui/HeroPattern';

function PathwayThumbnail({
  src,
  alt,
  label,
}: {
  src?: string;
  alt?: string;
  label: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-bg-subtle)] border-b border-[var(--color-border)]">
      {src && !failed ? (
        <img
          src={src}
          alt={alt || `${label} programme study pathway`}
          width={800}
          height={600}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EAF1FE] to-[#DCE8FD] p-4 text-center">
          <BookOpen className="size-6 text-[var(--color-primary)]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[var(--color-primary-dark)]">{label}</span>
        </div>
      )}
    </div>
  );
}

export function Component() {
  const [selectedLevel, setSelectedLevel] = useState<'featured' | Level>('featured');

  const displayedPrograms = useMemo(() => {
    if (selectedLevel === 'featured') {
      return PROGRAMS.filter((program) => program.featured).slice(0, 6);
    }
    return PROGRAMS.filter((program) => program.level === selectedLevel);
  }, [selectedLevel]);

  const teaserFaqs = FAQ_ITEMS.slice(0, 4);
  const featuredVideo =
    COLLEGE_VIDEOS.find((video) => video.featuredOnHome) || COLLEGE_VIDEOS[0];

  const homeGalleryPhotos = GALLERY_PHOTOS.filter(
    (photo) => photo.featuredOnHome,
  ).slice(0, 6);

  return (
    <>
      <PageMeta
        title="Pillars of Fire Bible College International | Accredited Bible College in Lagos, Nigeria"
        description="Pillars of Fire Bible College International (PFBCI) is an accredited Christian college in Egan Igando, Lagos, Nigeria. Offering online and on-campus Diplomas, Bachelor's, Master's, Doctorates, and PhD in theology and ministry. Apply today."
        path="/"
        keywords={[
          'Bible college Lagos',
          'Christian college Nigeria',
          'online Bible college',
          'theology school Nigeria',
          'ministry training Lagos',
          'accredited Bible college',
          'Christian university Lagos',
          'pastoral training Nigeria',
          'seminary online',
          'PFBCI',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/', 'Pillars of Fire Bible College International', 'Accredited Christian college in Egan Igando, Lagos, Nigeria offering online and on-campus Diplomas to PhD in theology and ministry.')} />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[var(--color-bg-navy)] text-white border-b border-white/10">
        <HeroPattern variant="home" />
        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-red-300 mb-3">
                Pillars of Fire Bible College International (PFBCI)
              </p>
              <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold tracking-tight leading-[1.08] text-white max-w-2xl">
                {SITE_CONFIG.hero.headline}
              </h1>
              <p className="mt-4 text-sm sm:text-[15px] text-blue-100/85 max-w-lg leading-relaxed font-normal">
                {SITE_CONFIG.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <LinkButton to="/apply" variant="accent" size="lg">
                  <span>{SITE_CONFIG.hero.primaryCta}</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </LinkButton>
                <LinkButton to="/programs" variant="inverse" size="lg">
                  {SITE_CONFIG.hero.secondaryCta}
                </LinkButton>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[260px] lg:min-h-[380px] overflow-hidden rounded-2xl border border-white/15 bg-blue-950 shadow-[var(--shadow-elevated)]">
                <img
                  src={SITE_CONFIG.hero.image}
                  alt={SITE_CONFIG.hero.imageAlt}
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071436]/70 via-transparent to-transparent"
                />
                <p className="absolute bottom-4 left-4 right-4 text-xs text-blue-50/95 font-medium">
                  Egan Igando Campus, Lagos · Live &amp; Guided Online Cohorts Worldwide
                </p>
              </div>
            </div>
          </div>

          {/* Quick Trust Strip */}
          <ul className="mt-10 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SITE_CONFIG.hero.trustItems.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-sm font-medium text-blue-50"
              >
                <CheckCircle2 className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Level Quick-Picker */}
      <PageSection variant="canvas">
        <Reveal>
          <SectionHeader
            eyebrow="Study Pathways"
            title="Choose Your Ministerial Training Level"
            description="Every level is structured for clear progression, available both on campus in Lagos and online for international students."
          />

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {ACTIVE_LEVELS.map((level) => {
              const count = PROGRAMS.filter((p) => p.level === level.id).length;
              return (
                <Link
                  key={level.id}
                  to={`/programs?level=${level.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl bg-white border border-[var(--color-border)] hover:border-[var(--color-primary)] shadow-[var(--shadow-card)] transition-colors"
                >
                  <PathwayThumbnail
                    src={level.image}
                    alt={level.imageAlt}
                    label={level.label}
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                        {level.durationLabel} · {count} {count === 1 ? 'Track' : 'Tracks'}
                      </p>
                      <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)]">
                        {level.label} Programmes
                      </h3>
                      <p className="mt-2 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                        {level.summary}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] group-hover:text-[var(--color-accent)] whitespace-nowrap">
                      Browse Programmes
                      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </PageSection>

      {/* 3. Why PFBCI — 4 Pillars */}
      <PageSection variant="subtle">
        <Reveal>
          <SectionHeader
            eyebrow="Why Pillars of Fire"
            title="Built on Sound Doctrine, Practical Experience, and Global Reach"
            description={SITE_CONFIG.mission}
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {SITE_CONFIG.whyPillars.map((pillar) => (
              <Card key={pillar.number} padding="md">
                <p className="text-xs font-bold text-[var(--color-accent)] tabular-nums">
                  {pillar.number}. Pillar
                </p>
                <h3 className="mt-1.5 text-lg font-bold text-[var(--color-ink)]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {pillar.description}
                </p>
              </Card>
            ))}
          </div>
        </Reveal>
      </PageSection>

      {/* 4. President's Welcome Excerpt */}
      <PageSection variant="surface">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] aspect-[3/4] max-w-md mx-auto lg:mx-0">
                <img
                  src="https://res.cloudinary.com/titznrnk/image/upload/v1797152646/Professor_Samuel_Oluwatoyin_PhD_President_Rector.jpg"
                  alt="Prof. Samuel Oluwatoyin Ibitoye, President of Pillars of Fire Bible College International"
                  width={900}
                  height={1200}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                From the Office of the President
              </p>
              <h2 className="mt-2 text-[var(--text-h2)] font-bold text-[var(--color-ink)] leading-tight">
                {PRESIDENT_SPEECH.title}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[var(--color-ink-muted)] leading-relaxed">
                {PRESIDENT_SPEECH.leadExcerpt}
              </p>
              <p className="mt-4 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                {PRESIDENT_SPEECH.paragraphs[0]}
              </p>
              <div className="mt-6 pt-5 border-t border-[var(--color-border)]">
                <p className="text-base font-bold text-[var(--color-ink)]">
                  {PRESIDENT_SPEECH.signature.name}
                </p>
                <p className="text-sm text-[var(--color-primary)] font-medium">
                  {PRESIDENT_SPEECH.signature.title}
                </p>
                <p className="text-xs text-[var(--color-ink-subtle)] mt-0.5">
                  {PRESIDENT_SPEECH.signature.credentials}
                </p>
              </div>
              <div className="mt-6">
                <LinkButton to="/president" variant="secondary">
                  Read Full Welcome Address
                </LinkButton>
              </div>
            </div>
          </div>
        </Reveal>
      </PageSection>

      {/* 5. Featured & Level Programmes */}
      <PageSection variant="canvas">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Accredited Curriculum"
              title="Explore Programmes by Level"
              description="Browse highlighted tracks or filter across Diploma, Bachelor, Master's, Doctorate, and PhD programmes."
            />
            <LinkButton
              to={selectedLevel === 'featured' ? '/programs' : `/programs?level=${selectedLevel}`}
              variant="primary"
              className="self-start sm:self-auto"
            >
              View All {PROGRAMS.length} Programmes
            </LinkButton>
          </div>

          <div
            role="group"
            aria-label="Filter homepage programmes by level"
            className="mt-6 inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg-subtle)] p-1.5 border border-[var(--color-border)]"
          >
            <button
              type="button"
              aria-pressed={selectedLevel === 'featured'}
              onClick={() => setSelectedLevel('featured')}
              className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedLevel === 'featured'
                  ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Featured (6)
            </button>
            {ACTIVE_LEVELS.map((lvl) => {
              const count = PROGRAMS.filter((p) => p.level === lvl.id).length;
              const isSelected = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {lvl.label} Programmes ({count})
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedPrograms.map((program) => (
              <ProgramCard key={program.slug} program={program} />
            ))}
          </div>
        </Reveal>
      </PageSection>

      {/* 6. Affiliations Strip */}
      <PageSection variant="subtle">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[var(--color-border)]">
            <SectionHeader
              eyebrow="Global Connections"
              title="Affiliated & Partner Institutions"
              description={AFFILIATIONS_CONTENT.certificatePolicy}
            />
            <LinkButton to="/affiliations" variant="secondary" className="self-start lg:self-auto">
              View Affiliations
            </LinkButton>
          </div>

          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {AFFILIATIONS_CONTENT.partners.map((partner) => (
              <li
                key={partner.id}
                className="rounded-xl bg-white border border-[var(--color-border)] p-4 flex flex-col justify-between"
              >
                <p className="text-xs font-semibold text-[var(--color-primary)]">
                  {partner.relationship}
                </p>
                <p className="mt-2 text-sm font-bold text-[var(--color-ink)] leading-snug">
                  {partner.name}
                </p>
                <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">
                  {partner.location}
                </p>
              </li>
            ))}
          </ul>

          <Card
            padding="lg"
            pattern="dark"
            className="mt-8 bg-[var(--color-bg-navy)] text-white border-white/10"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-300">
                  <Award className="size-4 shrink-0" aria-hidden="true" />
                  <span>{SITE_CONFIG.honoraryAward.eyebrow}</span>
                </p>
                <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white leading-snug">
                  {SITE_CONFIG.honoraryAward.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-blue-100/90 leading-relaxed">
                  {SITE_CONFIG.honoraryAward.statement}
                </p>
              </div>
              <LinkButton
                to="/honorary-awards"
                variant="accent"
                size="lg"
                className="self-start lg:self-center"
              >
                <span>Explore Awards &amp; Inductions</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </LinkButton>
            </div>
          </Card>
        </Reveal>
      </PageSection>

      {/* 7. How to Apply */}
      <PageSection variant="surface">
        <Reveal>
          <SectionHeader
            eyebrow="Admissions Process"
            title="Four Clear Steps to Begin Your Training"
            description="Apply online from anywhere in Nigeria or abroad and receive guidance from our Admissions Office."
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
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/apply" variant="accent">
              Start Application
            </LinkButton>
            <LinkButton to="/admissions" variant="secondary">
              Read Admissions Guide
            </LinkButton>
          </div>
        </Reveal>
      </PageSection>

      {/* 8. Scripture Motto Banner */}
      <section className="relative overflow-hidden bg-[var(--color-primary)] text-white py-12 sm:py-16">
        <HeroPattern tone="dark" />
        <div className="relative z-10 mx-auto max-w-[900px] px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
            College Motto · {SITE_CONFIG.motto.reference}
          </p>
          <blockquote className="mt-4 text-xl sm:text-2xl lg:text-3xl font-semibold leading-snug text-white">
            “{SITE_CONFIG.motto.verse}”
          </blockquote>
        </div>
      </section>

      {/* 9. FAQ Teaser & Final CTA */}
      <PageSection variant="canvas">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <AccordionGroup
                heading="Common Admissions Questions"
                headingId="home-faq-heading"
                items={teaserFaqs}
                allowExpandAll={false}
              />
              <div className="mt-5">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)]"
                >
                  <span>Read all frequently asked questions</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Card padding="lg" pattern="dark" className="bg-[var(--color-bg-navy)] text-white border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                  Ready to Enrol?
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white leading-tight">
                  Begin Your Ministry Preparation Today
                </h2>
                <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
                  Join pastors, church planters, worship leaders, and believers studying with PFBCI online and on campus in Lagos.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-3">
                  <LinkButton to="/apply" variant="accent" size="lg" className="w-full">
                    Apply Online Now
                  </LinkButton>
                  <LinkButton to="/contact" variant="inverse" size="lg" className="w-full">
                    Speak with Admissions
                  </LinkButton>
                </div>
              </Card>
            </div>
          </div>
        </Reveal>
      </PageSection>

      {/* 10. Featured College Video — Student Testimonials */}
      {featuredVideo ? (
        <PageSection variant="subtle">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7">
                <VideoShowcaseCard video={featuredVideo} compact />
              </div>

              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
                  College Videos · {featuredVideo.category}
                </p>
                <h2 className="mt-2 text-[var(--text-h2)] font-bold text-[var(--color-ink)] leading-tight">
                  Hear From Our Students
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                  {featuredVideo.description}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-[var(--color-ink)]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Real testimonies from Lagos and online students</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Sound Biblical teaching paired with practical ministry</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Faculty mentorship across Diploma to PhD levels</span>
                  </li>
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <LinkButton
                    to="/videos"
                    variant="primary"
                    size="lg"
                    className="group/btn hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] transition-all duration-200"
                  >
                    <PlayCircle className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110" aria-hidden="true" />
                    <span>View More Videos</span>
                    <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" aria-hidden="true" />
                  </LinkButton>
                  <LinkButton to="/apply" variant="secondary" size="lg">
                    Apply Now
                  </LinkButton>
                </div>
              </div>
            </div>
          </Reveal>
        </PageSection>
      ) : null}

      {/* 11. Gallery Teaser — Convocation Moments */}
      {homeGalleryPhotos.length > 0 ? (
        <PageSection variant="canvas">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <SectionHeader
                eyebrow="Campus Life"
                title="Moments From Our Convocation"
                description="A glimpse of graduating ministers, certificate presentations, faculty in full academic regalia, and the campus family celebrating together."
              />
              <LinkButton to="/gallery" variant="primary" className="self-start sm:self-auto group/btn">
                <Camera className="size-4 shrink-0" aria-hidden="true" />
                <span>View Full Gallery</span>
                <ArrowRight
                  className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                  aria-hidden="true"
                />
              </LinkButton>
            </div>

            <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {homeGalleryPhotos.map((photo) => (
                <Link
                  key={photo.id}
                  to="/gallery"
                  aria-label={`View ${photo.alt} in the PFBCI gallery`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[var(--shadow-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
                  />
                </Link>
              ))}
            </div>

            <div className="mt-6 flex justify-center sm:hidden">
              <LinkButton to="/gallery" variant="primary" size="lg">
                View Full Gallery
              </LinkButton>
            </div>
          </Reveal>
        </PageSection>
      ) : null}
    </>
  );
}

export default Component;
