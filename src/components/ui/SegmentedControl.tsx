import { useRef } from 'react';
import { cn } from './cn';

export interface SegOption<T extends string> {
  value: T;
  label: string;
}

/** Controle segmentado com setas ←/→ (padrão tablist). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  variant = 'pill',
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
  /** pill: controle segmentado; tabs: abas sublinhadas para navegação principal. */
  variant?: 'pill' | 'tabs';
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let j = i;
    if (e.key === 'ArrowRight') j = (i + 1) % options.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + options.length) % options.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = options.length - 1;
    else return;
    e.preventDefault();
    onChange(options[j].value);
    refs.current[j]?.focus();
  };
  const tabs = variant === 'tabs';
  return (
    <div role="tablist" aria-label={label} className={tabs ? 'flex gap-1 overflow-x-auto [scrollbar-width:none] sm:gap-6' : 'inline-flex rounded-pill border border-border bg-surface-2 p-1'}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'font-medium whitespace-nowrap transition-colors duration-150 ease-out',
              tabs
                ? cn('-mb-px border-b-2 px-2 py-3 text-body sm:px-0', on ? 'border-ink-1 text-ink-1' : 'border-transparent text-ink-2 hover:text-ink-1')
                : cn('rounded-pill', size === 'sm' ? 'px-3 py-1 text-small' : 'px-4 py-1.5 text-body', on ? 'bg-surface-1 text-ink-1 shadow-pop' : 'text-ink-2 hover:text-ink-1'),
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
