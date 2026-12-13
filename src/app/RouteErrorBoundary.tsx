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
        <LinkButton to="/" variant="primary">
          Return Home
        </LinkButton>
        <LinkButton to="/programs" variant="secondary">
          Browse Programmes
        </LinkButton>
      </div>
    </div>
  );
}
