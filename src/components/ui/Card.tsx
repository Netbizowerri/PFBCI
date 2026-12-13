import type { ReactNode } from 'react';
import { HeroPattern } from './HeroPattern';

export function Card({
  children,
  className = '',
  padding = 'md',
  id,
  pattern,
}: {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
  id?: string;
  pattern?: 'dark' | 'light';
}) {
  const padClass =
    padding === 'sm' ? 'p-5' : padding === 'lg' ? 'p-6 sm:p-8' : 'p-6';
  const hasCustomBg = /\bbg-/.test(className);
  return (
    <div
      id={id}
      className={`rounded-xl ${
        hasCustomBg ? '' : 'bg-[var(--color-bg-surface)]'
      } border border-[var(--color-border)] shadow-[var(--shadow-card)] ${
        pattern ? 'relative overflow-hidden' : ''
      } ${padClass} ${className}`}
    >
      {pattern ? <HeroPattern tone={pattern} /> : null}
      {pattern ? <div className="relative z-10">{children}</div> : children}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  inverse = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  inverse?: boolean;
}) {
  const alignClasses = align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl';
  return (
    <div className={alignClasses}>
      {eyebrow ? (
        <p
          className={`text-xs font-semibold tracking-wider uppercase mb-2 ${
            inverse ? 'text-red-300' : 'text-[var(--color-accent)]'
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`text-[var(--text-h2)] font-bold leading-tight ${
          inverse ? 'text-white' : 'text-[var(--color-ink)]'
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-3 text-base leading-relaxed ${
            inverse ? 'text-blue-100/90' : 'text-[var(--color-ink-muted)]'
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function StatTile({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] p-5">
      <p className="text-2xl sm:text-3xl font-bold text-[var(--color-primary)] tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{label}</p>
    </div>
  );
}
