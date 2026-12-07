// The house's page links, shown in the top bar. Styled like an old notice-board masthead:
// small-caps serif links, a thin rule under the current page, no pills or icons.

import { NavLink } from 'react-router-dom';
import { canModerate } from '../../lib/permissions';
import type { HouseWithMembership } from '../../types/models';
import { useAdminCounts } from './useAdminCounts';

/** One entry per page in the house. `path` is relative to /house/:houseId. */
export const HOUSE_PAGES = [
  { path: '', label: 'The Wheel' },
  { path: 'bounties', label: 'Wanted List' },
  { path: 'shame', label: 'Hall of Shame' },
  { path: 'members', label: 'Townsfolk' },
];

const link = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 pb-0.5 text-[15px] tracking-[0.08em] [font-variant:small-caps] transition-colors ${
    isActive ? 'border-indigo-600 text-slate-900' : 'border-transparent text-slate-600 hover:border-slate-400 hover:text-slate-900'
  }`;

export function HouseNav({ house }: { house: HouseWithMembership }) {
  const isAdmin = canModerate(house.membership);
  const counts = useAdminCounts(house.id, isAdmin);
  const base = `/house/${house.id}`;

  return (
    <nav className="flex gap-x-6 gap-y-2 overflow-x-auto">
      {HOUSE_PAGES.map((p) => (
        <NavLink key={p.path} to={p.path ? `${base}/${p.path}` : base} end className={link}>
          {p.label}
        </NavLink>
      ))}
      {isAdmin && (
        <NavLink to={`${base}/admin`} className={link}>
          The Office
          {counts.total > 0 && (
            <span className="ml-1 text-rose-600" title={`${counts.total} waiting for you`}>
              ({counts.total})
            </span>
          )}
        </NavLink>
      )}
    </nav>
  );
}
