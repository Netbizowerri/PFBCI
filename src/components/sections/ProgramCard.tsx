import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDuration, LEVEL_META, type Program } from '@/src/content/programs';

export function ProgramCard({ program }: { program: Program }) {
  const levelInfo = LEVEL_META[program.level];
  const modeLabel =
    program.mode.includes('online') && program.mode.includes('on-campus')
      ? 'Online & On-Campus'
      : program.mode.includes('online')
        ? 'Online'
        : 'On-Campus';

  return (
    <article className="program-card-container group flex flex-col justify-between rounded-xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-card)] hover:border-[var(--color-primary)]/40 transition-colors p-6">
      <div>
        <p className="text-xs font-semibold text-[var(--color-primary)] tracking-wide">
          <span>{levelInfo.label}</span>
          <span aria-hidden="true" className="mx-1.5 text-slate-400">
            ·
          </span>
          <span className="tabular-nums text-[var(--color-accent)]">
            {formatDuration(program.durationMonths)}
          </span>
          <span aria-hidden="true" className="mx-1.5 text-slate-400">
            ·
          </span>
          <span className="text-[var(--color-ink-subtle)] font-medium">{modeLabel}</span>
        </p>

        <h3 className="mt-2.5 text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)] transition-colors leading-snug">
          <Link to={`/programs/${program.slug}`} className="hover:underline underline-offset-4">
            {program.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm text-[var(--color-ink-muted)] leading-relaxed line-clamp-3">
          {program.summary}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
        <Link
          to={`/programs/${program.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] group-hover:text-[var(--color-accent)] transition-colors whitespace-nowrap"
        >
          <span>View details</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          to={`/apply?program=${program.slug}`}
          className="text-xs font-semibold text-[var(--color-ink-subtle)] hover:text-[var(--color-accent)] transition-colors whitespace-nowrap"
        >
          Apply
        </Link>
      </div>
    </article>
  );
}
