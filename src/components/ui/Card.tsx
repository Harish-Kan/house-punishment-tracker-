import type { ReactNode } from 'react';

// A paper panel with a thin ink border, like the reference's "Report a Sighting" form.
export function Card({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section
      className={`border border-slate-500/45 bg-white/50 p-5 shadow-[inset_0_0_40px_rgba(170,130,70,0.18),0_6px_14px_rgba(74,47,31,0.12)] ${className}`}
    >
      {(title || actions) && (
        <header className="mb-4 flex items-center justify-between gap-2 border-b border-slate-500/30 pb-2">
          {title && <h2 className="text-xl">{title}</h2>}
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
