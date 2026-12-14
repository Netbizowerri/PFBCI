import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Info,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '@/src/content/gallery';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card, SectionHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';

function GalleryImageTile({
  photo,
  aspectClass,
  onSelect,
}: {
  photo: GalleryPhoto;
  aspectClass: string;
  onSelect: (photo: GalleryPhoto, triggerEl: HTMLButtonElement | null) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={(e) => onSelect(photo, e.currentTarget)}
      aria-label={`Zoom in on ${photo.alt}`}
      className={`group relative block w-full ${aspectClass} overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] hover:border-blue-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]`}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center text-[var(--color-ink-subtle)]">
          <ImageIcon className="size-8 text-[var(--color-primary)]/40" aria-hidden="true" />
        </div>
      ) : (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-slate-950/15 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-[var(--color-bg-navy)] shadow-sm opacity-0 scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100"
      >
        <ZoomIn className="size-4 text-[var(--color-primary)]" />
      </span>
    </button>
  );
}

export function Component() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | GalleryCategory>('all');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const visiblePhotos = useMemo(
    () =>
      selectedCategory === 'all'
        ? GALLERY_PHOTOS
        : GALLERY_PHOTOS.filter((photo) => photo.category === selectedCategory),
    [selectedCategory],
  );

  const featuredWidePhotos = useMemo(
    () => (selectedCategory === 'all' ? visiblePhotos.filter((p) => p.featuredWide) : []),
    [selectedCategory, visiblePhotos],
  );

  const gridPhotos = useMemo(
    () =>
      selectedCategory === 'all'
        ? visiblePhotos.filter((p) => !p.featuredWide)
        : visiblePhotos,
    [selectedCategory, visiblePhotos],
  );

  const activePhoto =
    activePhotoIndex !== null && activePhotoIndex >= 0 && activePhotoIndex < visiblePhotos.length
      ? visiblePhotos[activePhotoIndex]
      : null;

  const openPhoto = useCallback(
    (photo: GalleryPhoto, triggerEl: HTMLButtonElement | null) => {
      const idx = visiblePhotos.findIndex((item) => item.id === photo.id);
      if (idx === -1) return;
      lastTriggerRef.current = triggerEl;
      setActivePhotoIndex(idx);
    },
    [visiblePhotos],
  );

  const closeLightbox = useCallback(() => {
    setActivePhotoIndex(null);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 0);
  }, []);

  const showPrevious = useCallback(() => {
    setActivePhotoIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev - 1 + visiblePhotos.length) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const showNext = useCallback(() => {
    setActivePhotoIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev + 1) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        showNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePhotoIndex, closeLightbox, showPrevious, showNext]);

  return (
    <>
      <PageMeta
        title="PFBCI Gallery"
        description="Explore campus, chapel worship, lecture hall, and library photographs from Pillars of Fire Bible College International (PFBCI), Lagos and online."
        path="/gallery"
      />

      <PageHero
        eyebrow="Campus Media"
        title="PFBCI Gallery"
        description="A visual window into chapel worship, Scripture lectures, theological study, and online ministerial formation across Pillars of Fire Bible College International."
        breadcrumbs={[{ label: 'PFBCI Gallery' }]}
        actions={
          <>
            <LinkButton to="/apply" variant="accent" size="lg">
              Apply Now
            </LinkButton>
            <LinkButton to="/videos" variant="inverse" size="lg">
              <Video className="size-4 shrink-0" aria-hidden="true" />
              <span>Watch PFBCI Videos</span>
            </LinkButton>
          </>
        }
      />

      <PageSection variant="canvas">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <SectionHeader
            eyebrow="Photo Highlights"
            title="Life & Study Across the College"
            description="Select any photograph below to inspect it in full view, or filter by campus area and academic life."
          />

          <div
            role="group"
            aria-label="Filter gallery photographs by category"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--color-bg-subtle)] p-1.5 border border-[var(--color-border)] self-start lg:self-auto"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => {
                setSelectedCategory('all');
                setActivePhotoIndex(null);
              }}
              className={`rounded-lg px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-white text-[var(--color-primary)] shadow-sm font-semibold'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              All Photos ({GALLERY_PHOTOS.length})
            </button>
            {GALLERY_CATEGORIES.map((category) => {
              const count = GALLERY_PHOTOS.filter((p) => p.category === category).length;
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedCategory(category);
                    setActivePhotoIndex(null);
                  }}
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

        <Card
          padding="sm"
          className="mt-6 bg-[var(--color-bg-subtle)] border-blue-200/80 flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--color-primary)] border border-blue-100">
            <Info className="size-4" aria-hidden="true" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] leading-relaxed">
            <span className="font-semibold text-[var(--color-ink)]">Representative Campus Preview:</span>{' '}
            These photographs currently depict typical Nigerian Bible college worship, lecture, and study settings and will be updated with official PFBCI photography as new campus archives are provided.
          </p>
        </Card>

        {featuredWidePhotos.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredWidePhotos.map((photo) => (
              <GalleryImageTile
                key={photo.id}
                photo={photo}
                aspectClass="aspect-[16/9]"
                onSelect={openPhoto}
              />
            ))}
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gridPhotos.map((photo) => (
            <GalleryImageTile
              key={photo.id}
              photo={photo}
              aspectClass="aspect-[4/3]"
              onSelect={openPhoto}
            />
          ))}
        </div>
      </PageSection>

      <PageSection variant="navy">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-red-300">
              See More of PFBCI
            </p>
            <h2 className="mt-2 text-[var(--text-h2)] font-bold text-white leading-tight">
              Watch Student Testimonies or Begin Your Study Journey
            </h2>
            <p className="mt-3 text-base text-blue-100/90 leading-relaxed">
              Hear directly from PFBCI students in our video archive or apply for the next online or Lagos on-campus cohort.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <LinkButton to="/videos" variant="inverse" size="lg">
              <span>Explore PFBCI Videos</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </LinkButton>
            <LinkButton to="/apply" variant="accent" size="lg">
              Apply Now
            </LinkButton>
          </div>
        </div>
      </PageSection>

      {activePhoto && activePhotoIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
          onClick={closeLightbox}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/92 p-4 sm:p-8"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeLightbox}
            aria-label="Close zoomed photo"
            className="fixed right-4 top-4 sm:right-6 sm:top-6 z-10 inline-flex size-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/80 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] max-w-5xl w-full items-center justify-center"
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="max-h-[86vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />

            {visiblePhotos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 inline-flex size-10 sm:size-11 items-center justify-center rounded-full bg-slate-950/75 border border-white/25 text-white hover:bg-[var(--color-primary)] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 inline-flex size-10 sm:size-11 items-center justify-center rounded-full bg-slate-950/75 border border-white/25 text-white hover:bg-[var(--color-primary)] transition-colors cursor-pointer"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

export default Component;
