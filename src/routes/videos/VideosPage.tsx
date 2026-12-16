import { useState } from 'react';
import { ArrowRight, Video } from 'lucide-react';
import { COLLEGE_VIDEOS, type VideoCategory } from '@/src/content/videos';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { VideoShowcaseCard } from '@/src/components/sections/VideoShowcaseCard';

export function Component() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | VideoCategory>('all');

  const categories = Array.from(new Set(COLLEGE_VIDEOS.map((v) => v.category)));
  const visibleVideos =
    selectedCategory === 'all'
      ? COLLEGE_VIDEOS
      : COLLEGE_VIDEOS.filter((v) => v.category === selectedCategory);

  return (
    <>
      <PageMeta
        title="PFBCI Videos | Student Testimonials Lagos"
        description="Watch student testimonials and official college recordings from Pillars of Fire Bible College International (PFBCI), Lagos and online."
        path="/videos"
        keywords={[
          'Bible college videos Lagos',
          'Christian college student testimonials Nigeria',
          'PFBCI video gallery',
          'theology college media',
        ]}
      />

      <PageHero
        eyebrow="College Media"
        title="PFBCI Videos"
        description="Watch student testimonials, ministerial reflections, and official recordings from Pillars of Fire Bible College International."
        breadcrumbs={[{ label: 'PFBCI Videos' }]}
        actions={
          <>
            <LinkButton to="/apply" variant="accent" size="lg">
              Apply Now
            </LinkButton>
            <LinkButton to="/gallery" variant="inverse" size="lg">
              View Photo Gallery
            </LinkButton>
          </>
        }
      />

      <PageSection variant="canvas">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Featured & Recent"
            title="Student Stories & Ministry Highlights"
            description="Hear directly from students and graduates preparing for ministry across Lagos and online cohorts worldwide."
          />

          <div
            role="group"
            aria-label="Filter college videos by category"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg-subtle)] p-1.5 border border-[var(--color-border)] self-start sm:self-auto"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              All Videos ({COLLEGE_VIDEOS.length})
            </button>
            {categories.map((category) => {
              const count = COLLEGE_VIDEOS.filter((v) => v.category === category).length;
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {visibleVideos.map((video) => (
              <VideoShowcaseCard key={video.id} video={video} />
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <Card padding="lg" pattern="light" className="bg-[var(--color-bg-subtle)]">
              <div className="flex items-center gap-2.5 text-[var(--color-primary)]">
                <Video className="size-5 shrink-0" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-wider">
                  Share Your Story
                </p>
              </div>
              <h2 className="mt-2 text-lg font-bold text-[var(--color-ink)]">
                Are You a PFBCI Student or Alumnus?
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                New campus chapels, convocation highlights, and alumni testimonies are added to this library regularly. Reach out to our Public Relations and Admissions office to submit your testimony.
              </p>
              <div className="mt-5">
                <LinkButton to="/contact" variant="secondary" className="w-full">
                  Contact Media &amp; Admissions
                </LinkButton>
              </div>
            </Card>

            <Card padding="lg" pattern="dark" className="bg-[var(--color-bg-navy)] text-white border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                Ready to Train?
              </p>
              <h2 className="mt-2 text-xl font-bold text-white leading-snug">
                Join the Next Cohort at PFBCI
              </h2>
              <p className="mt-2 text-sm text-blue-100/90 leading-relaxed">
                Explore accredited Diploma, Bachelor, Master&apos;s, Doctorate, and PhD tracks online or on campus in Lagos.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <LinkButton to="/apply" variant="accent" className="w-full">
                  <span>Start Application</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </LinkButton>
                <LinkButton to="/programs" variant="inverse" className="w-full">
                  Browse All Programmes
                </LinkButton>
              </div>
            </Card>
          </aside>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
