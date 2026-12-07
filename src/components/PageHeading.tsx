import type { ReactNode } from 'react';

/** Big slab page title with a spaced-out kicker above it, matching the full-page western layouts. */
export function PageHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <p className="sf-kicker">{kicker}</p>
      <h1 className="sf-heading mt-2 text-4xl sm:text-5xl">{title}</h1>
      {children && <p className="mt-2 max-w-xl text-lg">{children}</p>}
    </header>
  );
}
