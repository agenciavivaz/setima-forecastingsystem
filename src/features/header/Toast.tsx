import { create } from 'zustand';
import { useEffect } from 'react';

interface ToastState {
  msg: string | null;
  show: (m: string) => void;
  clear: () => void;
}
export const useToast = create<ToastState>((set) => ({ msg: null, show: (m) => set({ msg: m }), clear: () => set({ msg: null }) }));

export function ToastRegion() {
  const { msg, clear } = useToast();
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(clear, 2800);
    return () => clearTimeout(t);
  }, [msg, clear]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
      {msg && <div className="rounded-pill bg-ink-1 px-4 py-2 text-body text-surface-1 shadow-pop">{msg}</div>}
    </div>
  );
}
