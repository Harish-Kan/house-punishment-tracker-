import { BountyBoard } from '../../bounty/BountyBoard';
import { useHouseContext } from '../HouseLayout';

export function BountyBoardPage() {
  const { house } = useHouseContext();
  return <BountyBoard houseId={house.id} houseName={house.name} houseCreatedAt={house.createdAt} me={house.membership} />;
}
