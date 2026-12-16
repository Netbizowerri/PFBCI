import { useState } from 'react';
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from '@/src/content/faq';
import { PageMeta, JsonLd, buildFaqJsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { AccordionGroup } from '@/src/components/ui/Accordion';
import { LinkButton } from '@/src/components/ui/Button';

export function Component() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqCategory>('All');

  const visibleCategories =
    selectedCategory === 'All' ? FAQ_CATEGORIES : [selectedCategory];

  return (
    <>
      <PageMeta
        title="FAQ | PFBCI Bible College Lagos"
        description="Answers to common questions about PFBCI admissions, programmes, Providus Bank tuition transfer, international affiliated certificates, and online classes."
        path="/faq"
        keywords={[
          'PFBCI FAQ',
          'Bible college FAQ Nigeria',
          'Christian college admissions questions',
          'online Bible college FAQ',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/faq', 'FAQ', 'Answers to common questions about PFBCI admissions, programmes, tuition transfer, affiliated certificates, and online classes.')} />
      <JsonLd data={buildFaqJsonLd(FAQ_ITEMS)} />

      <PageHero
        eyebrow="Help & Guidance"
        title="Frequently Asked Questions"
        description="Everything prospective students, diaspora pastors, and church sponsors ask before applying to Pillars of Fire Bible College International."
        breadcrumbs={[{ label: 'FAQ' }]}
      />

      <PageSection variant="surface">
        {/* Category Segmented Filter */}
        <div
          role="group"
          aria-label="Filter questions by topic"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg-subtle)] p-1.5 mb-10"
        >
          {(['All', ...FAQ_CATEGORIES] as const).map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-4 py-2 min-h-[40px] text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="space-y-12 max-w-3xl">
          {visibleCategories.map((category) => {
            const items = FAQ_ITEMS.filter((item) => item.category === category);
            return (
              <AccordionGroup
                key={category}
                heading={category}
                headingId={`faq-cat-${category.toLowerCase().replace(/\s+/g, '-')}`}
                items={items}
              />
            );
          })}
        </div>

        <div className="mt-14 pt-8 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Still have a question for Admissions?
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)]">
              Reach our team directly via the contact form or WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/contact" variant="primary">
              Contact Admissions
            </LinkButton>
            <LinkButton to="/apply" variant="accent">
              Apply Now
            </LinkButton>
          </div>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
