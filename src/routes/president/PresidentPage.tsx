import { PRESIDENT_SPEECH } from '@/src/content/leadership';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { LinkButton } from '@/src/components/ui/Button';

export function Component() {
  return (
    <>
      <PageMeta
        title="President's Welcome | Prof. Samuel Oluwatoyin Ibitoye PFBCI"
        description="Read the official welcome address from Prof. Samuel Oluwatoyin Ibitoye, President of Pillars of Fire Bible College International, Lagos."
        path="/president"
        keywords={[
          'PFBCI President welcome address',
          'Bible college president Lagos Nigeria',
          'Prof Samuel Oluwatoyin Ibitoye',
          'Christian college leadership',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/president', "President's Welcome", "Official welcome address from Prof. Samuel Oluwatoyin Ibitoye, President of Pillars of Fire Bible College International, Lagos.")} />

      <PageHero
        eyebrow="Office of the President"
        title={PRESIDENT_SPEECH.title}
        description="A personal message from Prof. Samuel Oluwatoyin Ibitoye to prospective ministers, pastors, and students worldwide."
        breadcrumbs={[
          { label: 'About', to: '/about' },
          { label: "President's Welcome" },
        ]}
      />

      <PageSection variant="surface">
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Portrait Column (4:5 / 3:4 aspect ratio) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <figure>
              <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] aspect-[4/5]">
                <img
                  src="https://res.cloudinary.com/titznrnk/image/upload/v1797152646/Professor_Samuel_Oluwatoyin_PhD_President_Rector.jpg"
                  alt="Prof. Samuel Oluwatoyin Ibitoye, President of Pillars of Fire Bible College International"
                  width={800}
                  height={1000}
                  fetchPriority="high"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--color-ink-muted)]">
                <span className="font-bold text-[var(--color-ink)] block">
                  {PRESIDENT_SPEECH.signature.name}
                </span>
                <span>{PRESIDENT_SPEECH.signature.title}</span>
              </figcaption>
            </figure>
          </aside>

          {/* Editorial Speech Column */}
          <div className="lg:col-span-8 max-w-2xl">
            <p className="text-base font-semibold text-[var(--color-primary)]">
              {PRESIDENT_SPEECH.greeting}
            </p>

            <p className="mt-5 text-lg text-[var(--color-ink)] leading-relaxed font-medium">
              {PRESIDENT_SPEECH.leadExcerpt}
            </p>

            {/* Editorial Pull-Quote (hairline top/bottom rules, no thick left bar) */}
            <blockquote className="my-8 py-6 border-y border-[var(--color-border-strong)] text-xl sm:text-2xl font-semibold text-[var(--color-bg-navy)] leading-snug">
              “{PRESIDENT_SPEECH.pullQuote}”
            </blockquote>

            <div className="space-y-5 text-base text-[var(--color-ink-muted)] leading-relaxed">
              {PRESIDENT_SPEECH.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Signature Block */}
            <div className="mt-10 pt-6 border-t border-[var(--color-border)]">
              <p className="text-lg font-bold text-[var(--color-ink)]">
                {PRESIDENT_SPEECH.signature.name}
              </p>
              <p className="text-sm font-semibold text-[var(--color-primary)]">
                {PRESIDENT_SPEECH.signature.title}
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-subtle)]">
                {PRESIDENT_SPEECH.signature.credentials}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/apply" variant="accent" size="lg">
                Apply to PFBCI
              </LinkButton>
              <LinkButton to="/programs" variant="secondary" size="lg">
                Explore Programmes
              </LinkButton>
            </div>
          </div>
        </article>
      </PageSection>
    </>
  );
}

export default Component;
