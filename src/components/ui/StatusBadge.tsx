import { ArrowDown, Check, AlertTriangle } from 'lucide-react';
import type { Status } from '../../domain/engine';
import { cn } from './cn';

const MAP: Record<Status, { txt: string; Icon: typeof Check; cls: string; dot: string }> = {
  noPlano: { txt: 'No plano', Icon: Check, cls: 'text-good-text', dot: 'bg-good' },
  atencao: { txt: 'Atenção', Icon: AlertTriangle, cls: 'text-warning-text', dot: 'bg-warning' },
  abaixo: { txt: 'Abaixo', Icon: ArrowDown, cls: 'text-critical-text', dot: 'bg-critical' },
};

export function StatusBadge({ status, label, size = 'sm' }: { status: Status; label?: string; size?: 'sm' | 'md' }) {
  const m = MAP[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill border border-border bg-surface-1 font-medium',
        size === 'md' ? 'px-2.5 py-1 text-body' : 'px-2 py-0.5 text-small',
        m.cls,
      )}
    >
      <span className={cn('inline-flex size-4 items-center justify-center rounded-pill text-surface-1', m.dot)} aria-hidden>
        <m.Icon size={11} strokeWidth={2.5} />
      </span>
      {label ?? m.txt}
    </span>
  );
}
