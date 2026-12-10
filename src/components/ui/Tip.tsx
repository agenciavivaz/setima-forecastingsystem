import * as T from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

export function TipProvider({ children }: { children: ReactNode }) {
  return (
    <T.Provider delayDuration={150} skipDelayDuration={300}>
      {children}
    </T.Provider>
  );
}

/** Tooltip acessível (Radix). O gatilho precisa ser focável. */
export function Tip({ content, children, side = 'top' }: { content: ReactNode; children: ReactNode; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  if (!content) return <>{children}</>;
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          side={side}
          sideOffset={6}
          collisionPadding={12}
          className="z-50 max-w-[280px] rounded-field border border-border bg-surface-1 px-3 py-2 text-small text-ink-1 shadow-pop"
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
