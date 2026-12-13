import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '@/src/components/ui/Breadcrumbs';
import { HeroPattern } from '@/src/components/ui/HeroPattern';

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-[var(--color-bg-navy)] text-white border-b border-white/10">
      <HeroPattern variant="page" />
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-12 sm:py-16">
        {breadcrumbs ? (
          <div className="mb-4 [&_nav]:mb-0 [&_ol]:text-blue-200/80 [&_a:hover]:text-white [&_span[aria-current]]:text-white">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        ) : null}
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-widest text-red-300 mb-2">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-[clamp(2rem,3.6vw,3.125rem)] font-extrabold tracking-tight leading-[1.1] text-white max-w-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3.5 text-sm sm:text-[15px] text-blue-100/85 max-w-2xl leading-relaxed font-normal">
            {description}
          </p>
        ) : null}
        {actions ? <div className="mt-6 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}

export function PageSection({
  children,
  variant = 'canvas',
  className = '',
  id,
}: {
  children: ReactNode;
  variant?: 'canvas' | 'surface' | 'subtle' | 'navy';
  className?: string;
  id?: string;
}) {
  const bgClass =
    variant === 'surface'
      ? 'bg-[var(--color-bg-surface)]'
      : variant === 'subtle'
        ? 'relative overflow-hidden bg-[var(--color-bg-subtle)]'
        : variant === 'navy'
          ? 'relative overflow-hidden bg-[var(--color-bg-navy)] text-white'
          : 'bg-[var(--color-bg-canvas)]';

  return (
    <section id={id} className={`${bgClass} py-12 sm:py-16 ${className}`}>
      {variant === 'navy' ? <HeroPattern tone="dark" /> : null}
      {variant === 'subtle' ? <HeroPattern tone="light" /> : null}
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6">{children}</div>
    </section>
  );
}
