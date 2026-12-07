import { PageHeading } from '../../../components/PageHeading';
import { ActivityFeed } from '../../tracking/ActivityFeed';
import { Leaderboard } from '../../tracking/Leaderboard';
import { useHouseContext } from '../HouseLayout';

export function HallOfShamePage() {
  const { house } = useHouseContext();
  return (
    <>
      <PageHeading kicker={`The records of ${house.name}`} title="Hall of Shame">
        Every sentence ever handed down, and who's served the most.
      </PageHeading>
      <div className="grid gap-6 lg:grid-cols-2">
        <Leaderboard houseId={house.id} />
        <ActivityFeed houseId={house.id} />
      </div>
    </>
  );
}
