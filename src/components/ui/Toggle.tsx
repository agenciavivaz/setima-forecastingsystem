import * as S from '@radix-ui/react-switch';
import { cn } from './cn';

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  showLabel = false,
  visibleLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
  showLabel?: boolean;
  visibleLabel?: string;
}) {
  return (
    <label className={cn('inline-flex items-center gap-2 text-small text-ink-2', disabled && 'opacity-50')}>
      <S.Root
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-label={label}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-pill border transition-colors duration-150 ease-out',
          checked ? 'border-blue-500 bg-blue-500' : 'border-border-strong bg-surface-2',
        )}
      >
        <S.Thumb
          className={cn(
            'block size-4 rounded-pill bg-surface-1 shadow-pop transition-transform duration-150 ease-out',
            checked ? 'translate-x-[17px]' : 'translate-x-[1px]',
          )}
        />
      </S.Root>
      {showLabel && <span aria-hidden>{visibleLabel ?? label}</span>}
    </label>
  );
}
