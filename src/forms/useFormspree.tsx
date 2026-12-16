import { useActionState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { z } from 'zod';
import { submitToFormspree, type FormEndpointKey, type FormSubmissionMeta } from './formspree';

export interface FormActionState<TValues extends Record<string, unknown>> {
  status: 'idle' | 'success' | 'error';
  message: string;
  fieldErrors: Partial<Record<keyof TValues & string, string>>;
  submittedAt?: number;
}

export function useFormspreeAction<TValues extends Record<string, unknown>>(options: {
  endpoint: FormEndpointKey;
  schema: z.ZodType<TValues>;
  buildSubject: (values: TValues) => string;
  getReplyTo?: (values: TValues) => string | undefined;
  getMeta?: (values: TValues) => FormSubmissionMeta | undefined;
  onSuccess?: (values: TValues) => void;
}) {
  const isSubmittingRef = useRef(false);

  const initialState: FormActionState<TValues> = {
    status: 'idle',
    message: '',
    fieldErrors: {},
  };

  const [state, formAction, isPending] = useActionState(
    async (
      _prevState: FormActionState<TValues>,
      rawValues: TValues,
    ): Promise<FormActionState<TValues>> => {
      if (isSubmittingRef.current) {
        return _prevState;
      }

      const parsed = options.schema.safeParse(rawValues);
      if (!parsed.success) {
        const fieldErrors: Partial<Record<keyof TValues & string, string>> = {};
        for (const issue of parsed.error.issues) {
          const pathKey = issue.path[0];
          if (typeof pathKey === 'string' && !fieldErrors[pathKey as keyof TValues & string]) {
            fieldErrors[pathKey as keyof TValues & string] = issue.message;
          }
        }
        return {
          status: 'error',
          message: 'Please correct the highlighted fields below.',
          fieldErrors,
        };
      }

      isSubmittingRef.current = true;
      try {
        const result = await submitToFormspree(
          options.endpoint,
          parsed.data,
          options.buildSubject(parsed.data),
          options.getReplyTo ? options.getReplyTo(parsed.data) : undefined,
          options.getMeta ? options.getMeta(parsed.data) : undefined,
        );

        if (result.ok) {
          options.onSuccess?.(parsed.data);
          return {
            status: 'success',
            message: result.message,
            fieldErrors: {},
            submittedAt: Date.now(),
          };
        }

        return {
          status: 'error',
          message: result.message,
          fieldErrors: (result.fieldErrors || {}) as Partial<Record<keyof TValues & string, string>>,
        };
      } finally {
        isSubmittingRef.current = false;
      }
    },
    initialState,
  );

  return { state, formAction, isPending };
}

export function SubmitStatusButton({
  idleLabel,
  pendingLabel = 'Sending...',
  className = '',
  variant = 'accent',
}: {
  idleLabel: string;
  pendingLabel?: string;
  className?: string;
  variant?: 'primary' | 'accent';
}) {
  const { pending } = useFormStatus();
  const baseColor =
    variant === 'accent'
      ? 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white'
      : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white';

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 min-h-[48px] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer ${baseColor} ${className}`}
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="inline-block size-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
          />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <span>{idleLabel}</span>
      )}
    </button>
  );
}
