import { useId, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';

interface BaseFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

const CONTROL_BASE =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 min-h-[48px] text-base text-[var(--color-ink)] placeholder:text-slate-400 transition-colors';

function getBorderClass(error?: string): string {
  return error
    ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20'
    : 'border-slate-300 hover:border-[var(--color-primary)] focus:border-[var(--color-primary)]';
}

export function TextField({
  label,
  hint,
  error,
  required,
  id: providedId,
  className = '',
  ...rest
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-[var(--color-ink)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-accent)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? (
        <span id={hintId} className="text-xs text-[var(--color-ink-subtle)]">
          {hint}
        </span>
      ) : null}
      <input
        id={id}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} ${getBorderClass(error)}`}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent)]" role="alert">
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  error,
  required,
  id: providedId,
  className = '',
  children,
  ...rest
}: BaseFieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-[var(--color-ink)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-accent)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? (
        <span id={hintId} className="text-xs text-[var(--color-ink-subtle)]">
          {hint}
        </span>
      ) : null}
      <select
        id={id}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} ${getBorderClass(error)}`}
        {...rest}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent)]" role="alert">
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function TextareaField({
  label,
  hint,
  error,
  required,
  id: providedId,
  className = '',
  rows = 4,
  ...rest
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-[var(--color-ink)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-accent)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? (
        <span id={hintId} className="text-xs text-[var(--color-ink-subtle)]">
          {hint}
        </span>
      ) : null}
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} min-h-[120px] resize-y ${getBorderClass(error)}`}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent)]" role="alert">
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function CheckboxField({
  label,
  error,
  required,
  checked,
  onChange,
  name,
}: {
  label: string;
  error?: string;
  required?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
  name: string;
}) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={errorId}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-5 shrink-0 rounded border-slate-400 accent-[var(--color-primary)] cursor-pointer"
        />
        <label htmlFor={id} className="text-sm text-[var(--color-ink)] cursor-pointer leading-relaxed">
          {label}
          {required ? (
            <span className="ml-1 text-[var(--color-accent)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      </div>
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent)]" role="alert">
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function HoneypotField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div aria-hidden="true" className="visually-hidden">
      <label htmlFor="hp-field">Leave this field empty</label>
      <input
        id="hp-field"
        name="_gotcha"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
