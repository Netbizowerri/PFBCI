import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { LinkButton } from '@/src/components/ui/Button';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong';

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
        Page Error
      </p>
      <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
        {title}
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-muted)]">
        We encountered an unexpected issue loading this page. Please return to the home page or contact Admissions if the issue persists.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center rounded-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-5 py-2.5 min-h-[44px] text-sm font-semibold cursor-pointer transition-colors"
        >
          Reload Page
        </button>
        <LinkButton to="/" variant="secondary">
          Return Home
        </LinkButton>
        <LinkButton to="/programs" variant="ghost">
          Browse Programmes
        </LinkButton>
      </div>
    </div>
  );
}
