// Page chrome: a slim "signed in" strip, then the masthead (logo + house links), then the page.
// Inside a house, the masthead shows the house's name and its page links.

import { useQuery } from '@tanstack/react-query';
import { Link, Outlet, useMatch } from 'react-router-dom';
import { api } from '../data';
import { useUser } from '../features/auth/SessionContext';
import { useSignOut } from '../features/auth/useAuthActions';
import { HouseNav } from '../features/house/HouseNav';
import { qk } from '../lib/queries';
import { StarBadge } from './StarBadge';

const ROLE_LABEL = { owner: 'Owner', admin: 'Admin', member: 'Member' } as const;

export function AppLayout() {
  const user = useUser();
  const signOut = useSignOut();
  const houseId = useMatch('/house/:houseId/*')?.params.houseId;
  const house = useQuery({
    queryKey: qk.house(houseId ?? ''),
    queryFn: () => api.getHouse(houseId!),
    enabled: !!houseId,
    retry: false,
  });
  const h = houseId ? house.data : undefined;

  return (
    <div className="min-h-screen">
      {/* signed-in strip */}
      <div className="border-b border-slate-400/40">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-600">
          <span>
            {user.displayName}
            {h && <> · {ROLE_LABEL[h.membership.role]}</>}
          </span>
          <span aria-hidden>·</span>
          <Link to="/" className="hover:text-slate-900">
            All houses
          </Link>
          <span aria-hidden>·</span>
          <button className="uppercase tracking-[0.3em] [font-variant:normal] hover:text-slate-900" onClick={() => signOut.mutate(undefined)}>
            Switch user
          </button>
        </div>
      </div>

      {/* masthead */}
      <header className="border-b border-slate-400/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <Link to={h ? `/house/${h.id}` : '/'} className="flex items-center gap-3">
            <StarBadge size={36} />
            <span className="font-slab text-lg leading-[1.05]">
              {h ? h.name : 'House Punishment'}
              <br />
              Sheriff's Office
            </span>
          </Link>
          {h && <HouseNav house={h} />}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
