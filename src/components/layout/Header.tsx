import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ACTIVE_LEVELS, PROGRAMS } from '@/src/content/programs';
import { SITE_CONFIG } from '@/src/content/site';

const LOGO_URL = 'https://res.cloudinary.com/titznrnk/image/upload/v1797076167/PFBCUI.png';

function BrandLogo() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="text-base sm:text-lg font-bold tracking-tight text-[var(--color-bg-navy)]">
        Pillars of Fire
      </span>
    );
  }

  return (
    <img
      src={LOGO_URL}
      alt="Pillars of Fire Bible College International"
      width={300}
      height={75}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-[min(54vw,220px)] aspect-[4/1] sm:w-[300px] sm:h-[75px] object-contain shrink-0"
    />
  );
}

const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About the College', to: '/about' },
  { label: "President's Welcome", to: '/president' },
  { label: 'All Programmes', to: '/programs' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Online Learning', to: '/online-learning' },
  { label: 'PFBCI Videos', to: '/videos' },
  { label: 'PFBCI Gallery', to: '/gallery' },
  { label: 'Affiliations', to: '/affiliations' },
  { label: 'Honorary Awards & Inductions', to: '/honorary-awards' },
  { label: 'Fees & Payment', to: '/fees-and-payment' },
  { label: 'Request Certificate', to: '/request-certificate' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaMenuId = useId();
  const mobileNavId = useId();
  const megaContainerRef = useRef<HTMLDivElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Lock background page scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!megaOpen && !mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMegaOpen(false);
        if (mobileOpen) {
          setMobileOpen(false);
          mobileButtonRef.current?.focus();
        }
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        megaOpen &&
        megaContainerRef.current &&
        !megaContainerRef.current.contains(event.target as Node)
      ) {
        setMegaOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [megaOpen, mobileOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
      isActive
        ? 'text-[var(--color-primary)] border-[var(--color-accent)]'
        : 'text-[var(--color-ink)] border-transparent hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40'
    }`;

  const mobileDrawer =
    mobileOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            id={mobileNavId}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="lg:hidden fixed inset-x-0 top-16 sm:top-[88px] bottom-0 z-[100] h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5.5rem)] overflow-y-auto bg-white border-t border-[var(--color-border)] px-4 py-6 shadow-2xl"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {MOBILE_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-base font-medium transition-colors min-h-[44px] flex items-center ${
                      isActive
                        ? 'bg-[var(--color-bg-subtle)] text-[var(--color-primary)] font-semibold'
                        : 'text-[var(--color-ink)] hover:bg-[var(--color-bg-canvas)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-6 pt-6 border-t border-[var(--color-border)] pb-8">
              <Link
                to="/apply"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-5 py-3.5 min-h-[48px] text-base font-semibold"
              >
                Start Application
              </Link>
              <p className="mt-4 text-xs text-[var(--color-ink-subtle)] leading-relaxed">
                {SITE_CONFIG.address}
              </p>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-[90] h-16 sm:h-[88px] bg-white border-b border-[var(--color-border)]">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-2 sm:gap-4 lg:gap-6 xl:gap-8 px-3 sm:px-6">
          {/* Zone 1: Official Brand Logo */}
          <Link
            to="/"
            aria-label="Pillars of Fire Bible College International home"
            className="inline-flex items-center shrink-0"
          >
            <BrandLogo />
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-5 xl:gap-6">
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>

            <div
              ref={megaContainerRef}
              className="relative"
              onMouseLeave={() => setMegaOpen(false)}
            >
              <div className="inline-flex items-center gap-1">
                <NavLink to="/programs" className={navLinkClass}>
                  Programs
                </NavLink>
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls={megaMenuId}
                  aria-label="Toggle programmes menu"
                  onClick={() => setMegaOpen((prev) => !prev)}
                  onMouseEnter={() => setMegaOpen(true)}
                  className="inline-flex items-center justify-center rounded p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                >
                  <ChevronDown
                    className={`size-4 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {megaOpen ? (
                <div
                  id={megaMenuId}
                  className="absolute left-1/2 top-full mt-2 w-[620px] -translate-x-1/2 rounded-xl bg-white border border-[var(--color-border)] shadow-[var(--shadow-elevated)] p-6 z-50"
                >
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--color-border)]">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-ink)]">
                        Academic &amp; Ministerial Programmes
                      </p>
                      <p className="text-xs text-[var(--color-ink-subtle)]">
                        Online &amp; Lagos On-Campus · {PROGRAMS.length} Accredited Tracks
                      </p>
                    </div>
                    <Link
                      to="/programs"
                      className="text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] whitespace-nowrap"
                    >
                      View all programmes →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {ACTIVE_LEVELS.map((lvl) => {
                      const count = PROGRAMS.filter((p) => p.level === lvl.id).length;
                      return (
                        <Link
                          key={lvl.id}
                          to={`/programs?level=${lvl.id}`}
                          className="group rounded-lg border border-transparent hover:border-[var(--color-border)] hover:bg-[var(--color-bg-canvas)] p-3 transition-colors"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-primary)]">
                              {lvl.label}
                            </span>
                            <span className="text-xs text-[var(--color-ink-subtle)] tabular-nums">
                              {lvl.durationLabel} · {count}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--color-ink-muted)] line-clamp-2">
                            {lvl.summary}
                          </p>
                        </Link>
                      );
                    })}
                    <Link
                      to="/online-learning"
                      className="rounded-lg bg-[var(--color-bg-subtle)] hover:bg-blue-100 p-3 transition-colors"
                    >
                      <span className="text-sm font-semibold text-[var(--color-primary)]">
                        Online &amp; Diaspora Study
                      </span>
                      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                        Compare online vs Lagos on-campus classes.
                      </p>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <NavLink to="/admissions" className={navLinkClass}>
              Admissions
            </NavLink>
            <NavLink to="/affiliations" className={navLinkClass}>
              Affiliations
            </NavLink>
            <NavLink to="/fees-and-payment" className={navLinkClass}>
              Fees
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/apply"
              className="inline-flex items-center justify-center rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-2.5 sm:px-4 py-1.5 sm:py-2 min-h-[36px] sm:min-h-[42px] text-[11px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Apply Now
            </Link>

            <button
              ref={mobileButtonRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls={mobileNavId}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-canvas)] text-[var(--color-ink)] size-10 sm:size-11 cursor-pointer"
            >
              {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
      {mobileDrawer}
    </>
  );
}
