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
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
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
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-pill border border-border bg-surface-2 p-1">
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
              'rounded-pill font-medium transition-colors duration-150 ease-out',
              size === 'sm' ? 'px-3 py-1 text-small' : 'px-4 py-1.5 text-body',
              on ? 'bg-surface-1 text-ink-1 shadow-pop' : 'text-ink-2 hover:text-ink-1',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
