export type FormEndpointKey =
  | 'apply'
  | 'contact'
  | 'payment'
  | 'certificate'
  | 'newsletter';

export interface FormspreeResponseError {
  field?: string;
  message: string;
}

export interface FormSubmissionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  referenceNumber?: string;
}

export interface FormSubmissionMeta {
  referenceNumber?: string;
  programTitle?: string;
  formFeeNGN?: number;
}

const ENDPOINT_ENV_MAP: Record<FormEndpointKey, string | undefined> = {
  apply: import.meta.env.VITE_FORMSPREE_APPLY as string | undefined,
  contact: import.meta.env.VITE_FORMSPREE_CONTACT as string | undefined,
  payment: import.meta.env.VITE_FORMSPREE_PAYMENT as string | undefined,
  certificate: import.meta.env.VITE_FORMSPREE_CERTIFICATE as string | undefined,
  newsletter: import.meta.env.VITE_FORMSPREE_NEWSLETTER as string | undefined,
};

export function getFormspreeEndpoint(key: FormEndpointKey): string | null {
  const raw = ENDPOINT_ENV_MAP[key]?.trim();
  if (!raw || raw.includes('your-') || !raw.startsWith('https://')) {
    return null;
  }
  return raw;
}

export async function submitToFormspree(
  key: FormEndpointKey,
  payload: Record<string, unknown>,
  subject: string,
  replyTo?: string,
  meta?: FormSubmissionMeta,
): Promise<FormSubmissionResult> {
  // Honeypot guard: silently succeed if automated bot populated _gotcha
  if (typeof payload._gotcha === 'string' && payload._gotcha.trim().length > 0) {
    return {
      ok: true,
      message: 'Submission received.',
    };
  }

  // Primary submission to PFBCI server backend (saves to CRM, triggers instant admin + welcome emails, syncs Privyr)
  try {
    const apiResponse = await fetch('/api/forms/submit', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        formType: key,
        subject,
        payload,
        meta,
      }),
    });

    const apiData = (await apiResponse.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      referenceNumber?: string;
    };

    if (apiResponse.ok && apiData.ok) {
      // Optional secondary Formspree relay if configured in env
      const formspreeEndpoint = getFormspreeEndpoint(key);
      if (formspreeEndpoint) {
        const bodyPayload: Record<string, unknown> = {
          ...payload,
          _subject: subject,
        };
        if (replyTo) {
          bodyPayload._replyto = replyTo;
        }
        void fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyPayload),
        }).catch(() => {
          // Non-blocking secondary relay
        });
      }

      return {
        ok: true,
        message: apiData.message || 'Thank you. Your submission has been sent to our Admissions Office.',
        referenceNumber: apiData.referenceNumber,
      };
    }

    if (apiResponse.status >= 400 && apiResponse.status < 500) {
      return {
        ok: false,
        message: apiData.message || 'Please check the form fields and try again.',
      };
    }
  } catch {
    // Fall through to Formspree if running purely static without API server
  }

  const endpoint = getFormspreeEndpoint(key);
  if (!endpoint) {
    return {
      ok: false,
      message: 'Unable to submit right now. Please check your connection or reach Admissions directly via WhatsApp or email.',
    };
  }

  const bodyPayload: Record<string, unknown> = {
    ...payload,
    _subject: subject,
  };
  if (replyTo) {
    bodyPayload._replyto = replyTo;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    });

    if (response.ok) {
      return {
        ok: true,
        message: 'Thank you. Your submission has been sent to our Admissions Office.',
      };
    }

    const parsed = (await response.json().catch(() => ({}))) as {
      error?: string;
      errors?: FormspreeResponseError[];
    };

    if (response.status === 422 && Array.isArray(parsed.errors)) {
      const fieldErrors: Record<string, string> = {};
      for (const err of parsed.errors) {
        if (err.field) {
          fieldErrors[err.field] = err.message;
        }
      }
      return {
        ok: false,
        message: 'Please review the highlighted fields and try again.',
        fieldErrors,
      };
    }

    return {
      ok: false,
      message: parsed.error || `Unable to submit right now (HTTP ${response.status}). Please try again.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Network error while sending your form. Please check your internet connection and retry.',
    };
  }
}
