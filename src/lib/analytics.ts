export type AnalyticsEventName =
  | 'apply_start'
  | 'apply_submit'
  | 'contact_submit'
  | 'copy_account_number'
  | 'program_view';

const CONSENT_STORAGE_KEY = 'pfbci_analytics_consent';

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, string> }) => void;
  }
}

export function getAnalyticsConsent(): 'accepted' | 'declined' | null {
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored === 'accepted' || stored === 'declined') return stored;
    return null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(choice: 'accepted' | 'declined') {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Ignore storage restriction
  }
  if (choice === 'accepted') {
    loadAnalyticsAfterInteraction();
  }
}

let analyticsLoaded = false;

export function loadAnalyticsAfterInteraction() {
  if (analyticsLoaded || typeof document === 'undefined') return;
  const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;
  if (!domain || getAnalyticsConsent() !== 'accepted') return;

  analyticsLoaded = true;
  const script = document.createElement('script');
  script.defer = true;
  script.setAttribute('data-domain', domain);
  script.src = 'https://plausible.io/js/script.js';
  document.body.appendChild(script);
}

export function trackEvent(
  eventName: AnalyticsEventName,
  props?: Record<string, string>,
) {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'accepted') return;

  if (typeof window.plausible === 'function') {
    window.plausible(eventName, props ? { props } : undefined);
  }
}
