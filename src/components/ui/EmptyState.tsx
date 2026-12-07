import type { ReactNode } from 'react';

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-slate-500/50 p-4 text-center italic text-slate-600">{children}</p>;
}
