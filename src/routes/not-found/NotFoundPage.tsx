import { PageMeta } from '@/src/lib/seo';
import { PageSection } from '@/src/app/PageLayout';
import { LinkButton } from '@/src/components/ui/Button';

export function NotFoundView() {
  return (
    <>
      <PageMeta
        title="Page Not Found"
        description="The page you requested could not be found on Pillars of Fire Bible College International."
        path="/404"
        noIndex
      />

      <PageSection variant="canvas" className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--color-accent)] tabular-nums">
            404 Error
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
            Page Not Found
          </h1>
          <p className="mt-4 text-base text-[var(--color-ink-muted)] leading-relaxed">
            The page or programme you are looking for may have moved or does not exist. Use the quick links below to continue exploring PFBCI.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LinkButton to="/programs" variant="primary">
              Browse Programmes
            </LinkButton>
            <LinkButton to="/apply" variant="accent">
              Apply Now
            </LinkButton>
            <LinkButton to="/contact" variant="secondary">
              Contact Admissions
            </LinkButton>
          </div>
        </div>
      </PageSection>
    </>
  );
}

export function Component() {
  return <NotFoundView />;
}

export default Component;
