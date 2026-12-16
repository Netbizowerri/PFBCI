import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Header } from '@/src/components/layout/Header';
import { Footer } from '@/src/components/layout/Footer';
import { FloatingActions } from '@/src/components/layout/FloatingActions';
import { JsonLd, buildOrganizationJsonLd } from '@/src/lib/seo';
import { trackPageView } from '@/src/lib/analytics';

export function RootLayout() {
  const location = useLocation();
  const isInitialMount = useRef(true);
  const mainRef = useRef<HTMLElement>(null);

  // Track public website page views for Admin Dashboard analytics
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  // Move focus cleanly to the main heading on route changes for screen-reader and keyboard users
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const heading = mainRef.current?.querySelector('h1');
      if (heading instanceof HTMLElement) {
        if (!heading.hasAttribute('tabindex')) {
          heading.setAttribute('tabindex', '-1');
        }
        heading.classList.add('outline-none');
        heading.focus({ preventScroll: true });
      } else {
        mainRef.current?.focus({ preventScroll: true });
      }
    }, 40);

    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  const hasProgramStickyBar = location.pathname.startsWith('/programs/');

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-bg-canvas)] text-[var(--color-ink)]">
      <JsonLd data={buildOrganizationJsonLd()} />
      <a
        href="#main-content"
        className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--color-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header />

      <main ref={mainRef} id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      <Footer />
      <FloatingActions offsetBottom={hasProgramStickyBar} />
      <ScrollRestoration />
    </div>
  );
}
