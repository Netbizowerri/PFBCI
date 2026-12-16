import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, Search, X } from 'lucide-react';
import { ACTIVE_LEVELS, LEVEL_META, PROGRAMS, type Level } from '@/src/content/programs';
import { SITE_CONFIG } from '@/src/content/site';
import { PageMeta, JsonLd, buildWebPageJsonLd } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { ProgramCard } from '@/src/components/sections/ProgramCard';
import { Card } from '@/src/components/ui/Card';
import { Button, LinkButton } from '@/src/components/ui/Button';

type SortOrder = 'level-asc' | 'duration-asc' | 'duration-desc' | 'title-asc';

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawLevel = searchParams.get('level') as Level | null;
  const activeLevel: 'all' | Level =
    rawLevel && ACTIVE_LEVELS.some((l) => l.id === rawLevel) ? rawLevel : 'all';

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState<SortOrder>('level-asc');

  const handleSelectLevel = (level: 'all' | Level) => {
    const next = new URLSearchParams(searchParams);
    if (level === 'all') {
      next.delete('level');
    } else {
      next.set('level', level);
    }
    setSearchParams(next, { replace: true });
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const filteredPrograms = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = PROGRAMS.filter((program) => {
      if (activeLevel !== 'all' && program.level !== activeLevel) return false;
      if (!normalized) return true;
      return (
        program.title.toLowerCase().includes(normalized) ||
        program.summary.toLowerCase().includes(normalized) ||
        LEVEL_META[program.level].label.toLowerCase().includes(normalized)
      );
    });

    const sorted = [...list];
    if (sortBy === 'duration-asc') {
      sorted.sort((a, b) => a.durationMonths - b.durationMonths || a.title.localeCompare(b.title));
    } else if (sortBy === 'duration-desc') {
      sorted.sort((a, b) => b.durationMonths - a.durationMonths || a.title.localeCompare(b.title));
    } else if (sortBy === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [activeLevel, query, sortBy]);

  return (
    <>
      <PageMeta
        title="Academic Programmes | Diploma to PhD in Theology"
        description={`Explore all ${PROGRAMS.length} accredited online and on-campus Diploma, Bachelor, Master's, Doctorate, and PhD programmes at Pillars of Fire Bible College International.`}
        path="/programs"
        keywords={[
          'Bible college programmes Lagos',
          'Christian college courses Nigeria',
          'Diploma in Theology Nigeria',
          'Bachelor of Theology online',
          'Master of Divinity Nigeria',
          'PhD Theology Lagos',
          'accredited theological programmes',
        ]}
      />
      <JsonLd data={buildWebPageJsonLd('/programs', 'Academic Programmes', `Explore all ${PROGRAMS.length} accredited online and on-campus Diploma, Bachelor, Master's, Doctorate, and PhD programmes at Pillars of Fire Bible College International.`)} />

      <PageHero
        eyebrow="Curriculum Catalogue"
        title="Academic & Ministerial Programmes"
        description="Filter by degree level, search by ministry focus, or sort by duration. All programmes are offered online and on campus in Lagos."
        breadcrumbs={[{ label: 'Programmes' }]}
      />

      <PageSection variant="canvas">
        {/* Search & Filter Controls wrapped in <search> landmark */}
        <search aria-label="Filter programmes" className="rounded-xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Level Segmented Tabs (Certificate hidden until client supplies tracks) */}
            <div
              role="group"
              aria-label="Filter by level"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg-subtle)] p-1.5"
            >
              <button
                type="button"
                aria-pressed={activeLevel === 'all'}
                onClick={() => handleSelectLevel('all')}
                className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeLevel === 'all'
                    ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                All ({PROGRAMS.length})
              </button>
              {ACTIVE_LEVELS.map((lvl) => {
                const count = PROGRAMS.filter((p) => p.level === lvl.id).length;
                const active = activeLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectLevel(lvl.id)}
                    className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {lvl.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search Input & Sort */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:w-64">
                <label htmlFor="program-search" className="visually-hidden">
                  Search programmes by title or topic
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                />
                <input
                  id="program-search"
                  type="search"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search theology, music..."
                  className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-9 py-2 min-h-[44px] text-sm text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)]"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleQueryChange('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div>
                <label htmlFor="program-sort" className="visually-hidden">
                  Sort programmes
                </label>
                <select
                  id="program-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOrder)}
                  className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-3.5 py-2 min-h-[44px] text-sm text-[var(--color-ink)] focus:border-[var(--color-primary)]"
                >
                  <option value="level-asc">Sort: Level progression</option>
                  <option value="duration-asc">Sort: Shortest duration first</option>
                  <option value="duration-desc">Sort: Longest duration first</option>
                  <option value="title-asc">Sort: Alphabetical (A–Z)</option>
                </select>
              </div>
            </div>
          </div>
        </search>

        {/* Polite live region for results count */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm font-medium text-[var(--color-ink-muted)] tabular-nums">
            Showing {filteredPrograms.length} of {PROGRAMS.length} programmes
            {activeLevel !== 'all' ? ` in ${LEVEL_META[activeLevel].label}` : ''}
          </p>
          {activeLevel !== 'all' || query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchParams({}, { replace: true });
              }}
              className="text-sm font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          ) : null}
        </div>

        {/* Grid or Empty State */}
        {filteredPrograms.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPrograms.map((program) => (
              <ProgramCard key={program.slug} program={program} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl bg-white border border-[var(--color-border)] p-10 text-center max-w-lg mx-auto">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              No matching programmes found
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Try clearing your search term or selecting all programme levels.
            </p>
            <div className="mt-5">
              <Button
                variant="primary"
                onClick={() => {
                  setQuery('');
                  setSearchParams({}, { replace: true });
                }}
              >
                Show All Programmes
              </Button>
            </div>
          </div>
        )}

        <Card
          padding="lg"
          pattern="dark"
          className="mt-12 bg-[var(--color-bg-navy)] text-white border-white/10"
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
