import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/src/lib/format';
import { getAnalyticsConsent, setAnalyticsConsent } from '@/src/lib/analytics';

export function FloatingActions({ offsetBottom = false }: { offsetBottom?: boolean }) {
  const [consent, setConsent] = useState<'accepted' | 'declined' | null>(() =>
    typeof window !== 'undefined' ? getAnalyticsConsent() : 'declined',
  );

  const handleConsent = (choice: 'accepted' | 'declined') => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  return (
    <>
      {/* Discreet WhatsApp quick enquiry button */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Admissions on WhatsApp"
        className={`fixed right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white shadow-[var(--shadow-elevated)] transition-transform duration-150 hover:scale-[1.03] px-4 py-3 min-h-[48px] ${
          offsetBottom ? 'bottom-20 sm:bottom-5' : 'bottom-5'
        }`}
      >
        <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
          WhatsApp Admissions
        </span>
      </a>

      {/* Lightweight cookie/analytics notice only when undecided */}
      {consent === null ? (
        <aside
          aria-label="Cookie notice"
          className="fixed left-4 bottom-4 z-30 max-w-sm rounded-xl bg-white border border-[var(--color-border-strong)] shadow-[var(--shadow-elevated)] p-4 hidden sm:block"
        >
          <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
            We only use optional privacy-friendly analytics to improve admissions pages. No advertising cookies are used.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent('accepted')}
              className="rounded-md bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleConsent('declined')}
              className="rounded-md border border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)] text-[var(--color-ink)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              Decline
            </button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
