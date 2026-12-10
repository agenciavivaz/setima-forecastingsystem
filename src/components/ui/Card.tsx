import type { ReactNode } from 'react';
import { cn } from './cn';

export function Card({ children, className, as: As = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As className={cn('rounded-card border border-border bg-surface-1 p-6', className)} {...rest}>
      {children}
    </As>
  );
}

export function SectionHeader({ letra, titulo, children, id }: { letra?: string; titulo: string; children?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <h2 id={id} className="text-h1">
        {letra && <span className="mr-2 text-ink-2">{letra}</span>}
        {titulo}
      </h2>
      {children}
    </div>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('label-caps text-ink-2', className)}>{children}</div>;
}

export function Nota({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-small text-ink-2', className)}>{children}</p>;
}
