export type AnalyticsEventName =
  | 'apply_start'
  | 'apply_submit'
  | 'contact_submit'
  | 'payment_submit'
  | 'certificate_submit'
  | 'newsletter_submit'
  | 'copy_account_number'
  | 'program_view';

const CONSENT_STORAGE_KEY = 'pfbci_analytics_consent';
const SESSION_STORAGE_KEY = 'pfbci_session_id';

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, string> }) => void;
  }
}

function getSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'anonymous';
  }
}

function getDeviceType(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function sendFirstPartyTelemetry(
  eventType: 'page_view' | AnalyticsEventName,
  path: string,
  props?: Record<string, string>,
) {
  if (typeof window === 'undefined' || path.startsWith('/admin')) return;

  const payload = {
    eventType,
    path,
    referrer: document.referrer || '',
    deviceType: getDeviceType(),
    sessionId: getSessionId(),
    props,
  };

  void fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Ignore transient analytics network errors so visitor browsing is never disrupted
  });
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

export function trackPageView(pathname: string) {
  sendFirstPartyTelemetry('page_view', pathname);
}

export function trackEvent(
  eventName: AnalyticsEventName,
  props?: Record<string, string>,
) {
  if (typeof window === 'undefined') return;

  sendFirstPartyTelemetry(eventName, window.location.pathname, props);

  if (getAnalyticsConsent() === 'accepted' && typeof window.plausible === 'function') {
    window.plausible(eventName, props ? { props } : undefined);
  }
}
