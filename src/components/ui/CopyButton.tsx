import { useEffect, useRef, useState } from 'react';
import { Check, Copy, AlertTriangle } from 'lucide-react';

let lastAnnouncedCopy = '';

export function CopyButton({
  value,
  label = 'Copy account number',
  onCopied,
}: {
  value: string;
  label?: string;
  onCopied?: () => void;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (msg: string, nextStatus: 'copied' | 'failed') => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    let safeMessage = msg;
    if (safeMessage === lastAnnouncedCopy) {
      safeMessage += '\u00A0';
    }
    lastAnnouncedCopy = safeMessage;
    setStatus(nextStatus);
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(safeMessage));

    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
      setAnnouncement('');
    }, 2400);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      announce('Account number copied to clipboard', 'copied');
      onCopied?.();
    } catch {
      try {
        const previousFocus = document.activeElement as HTMLElement | null;
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
        document.body.append(field);
        field.select();
        const ok = document.execCommand('copy');
        field.remove();
        previousFocus?.focus({ preventScroll: true });
        if (ok) {
          announce('Account number copied to clipboard', 'copied');
          onCopied?.();
          return;
        }
      } catch {
        // Fall through to error announcement
      }
      announce('Copy failed. Please copy the account number manually.', 'failed');
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 min-h-[44px] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
          status === 'copied'
            ? 'bg-[var(--color-success)] text-white'
            : status === 'failed'
              ? 'bg-[var(--color-accent)] text-white'
              : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white'
        }`}
      >
        {status === 'copied' ? (
          <Check className="size-4 shrink-0" aria-hidden="true" />
        ) : status === 'failed' ? (
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="size-4 shrink-0" aria-hidden="true" />
        )}
        <span>
          {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label}
        </span>
      </button>
      <span
        role="status"
        className={`text-sm font-medium transition-opacity duration-150 ${
          announcement ? 'opacity-100' : 'opacity-0'
        } ${status === 'failed' ? 'text-[var(--color-accent)]' : 'text-[var(--color-success)]'}`}
      >
        {announcement}
      </span>
    </div>
  );
}
