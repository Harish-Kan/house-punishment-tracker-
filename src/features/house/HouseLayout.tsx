// Loads the house for every /house/:houseId/* route and blocks non-members.
// The house's page links live in the top bar (see HouseNav, rendered by AppLayout).

import { Link, Outlet, useOutletContext, useParams } from 'react-router-dom';
import { Card, ErrorText } from '../../components/ui';
import type { HouseWithMembership } from '../../types/models';
import { useHouse } from '../houses/useHouses';

export interface HouseOutletContext {
  house: HouseWithMembership;
}

export const useHouseContext = () => useOutletContext<HouseOutletContext>();

export function HouseLayout() {
  const { houseId = '' } = useParams();
  const house = useHouse(houseId);

  if (house.isLoading) return <p className="p-8 text-center text-slate-500">Loading house…</p>;
  if (house.error || !house.data)
    return (
      <Card title="Can't open this house">
        <ErrorText error={house.error} />
        <Link to="/" className="mt-3 inline-block text-sm text-indigo-700 hover:underline">
          Back to your houses
        </Link>
      </Card>
    );

  return <Outlet context={{ house: house.data } satisfies HouseOutletContext} />;
}
