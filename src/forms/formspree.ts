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
): Promise<FormSubmissionResult> {
  // Honeypot guard: silently succeed if automated bot populated _gotcha
  if (typeof payload._gotcha === 'string' && payload._gotcha.trim().length > 0) {
    return {
      ok: true,
      message: 'Submission received.',
    };
  }

  const endpoint = getFormspreeEndpoint(key);
  if (!endpoint) {
    return {
      ok: false,
      message:
        'Formspree endpoint is not yet configured in environment variables (VITE_FORMSPREE_*). Add your live Formspree endpoint in .env to enable email delivery, or reach Admissions directly via WhatsApp or email.',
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
