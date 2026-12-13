import { useRef, useState } from 'react';

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

export function AccordionGroup({
  heading,
  headingId,
  items,
  allowExpandAll = true,
}: {
  heading: string;
  headingId: string;
  items: AccordionEntry[];
  allowExpandAll?: boolean;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const [allExpanded, setAllExpanded] = useState(false);

  const syncExpandedState = () => {
    const container = containerRef.current;
    if (!container) return;
    const detailsEls = Array.from(container.querySelectorAll('details'));
    setAllExpanded(detailsEls.length > 0 && detailsEls.every((el) => el.open));
  };

  const handleToggleAll = () => {
    const container = containerRef.current;
    if (!container) return;
    const nextState = !allExpanded;
    for (const el of container.querySelectorAll('details')) {
      el.open = nextState;
    }
    setAllExpanded(nextState);
  };

  return (
    <section
      ref={containerRef}
      className="mwg-accordion space-y-3"
      aria-labelledby={headingId}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <h2 id={headingId} className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
          {heading}
        </h2>
        {allowExpandAll && items.length > 1 ? (
          <button
            type="button"
            aria-expanded={allExpanded}
            onClick={handleToggleAll}
            className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors px-3 py-1.5 rounded-md hover:bg-[var(--color-bg-subtle)] cursor-pointer whitespace-nowrap shrink-0"
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        ) : null}
      </div>
      {items.map((item) => (
        <details
          key={item.id}
          onToggle={syncExpandedState}
        >
          <summary>{item.question}</summary>
          <div className="mwg-accordion-body text-sm sm:text-base leading-relaxed">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </section>
  );
}
