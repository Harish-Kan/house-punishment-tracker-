import type { ReactNode } from 'react';

type Tone = 'gray' | 'indigo' | 'amber' | 'green' | 'rose' | 'purple';

// Thin ink-bordered labels instead of coloured pills.
const tones: Record<Tone, string> = {
  gray: 'border-slate-500 text-slate-700',
  indigo: 'border-indigo-600 text-indigo-600',
  amber: 'border-amber-800 text-amber-800',
  green: 'border-emerald-600 text-emerald-700',
  rose: 'border-rose-600 text-rose-700',
  purple: 'border-purple-700 text-purple-700',
};

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-block whitespace-nowrap border px-1.5 text-[13px] leading-5 tracking-[0.08em] [font-variant:small-caps] ${tones[tone]}`}>
      {children}
    </span>
  );
}
