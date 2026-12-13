import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--color-ink-subtle)]">
        <li>
          <Link to="/" className="hover:text-[var(--color-primary)] transition-colors">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="hover:text-[var(--color-primary)] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-[var(--color-ink)]">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
