import { useNavigate } from 'react-router-dom';
import { PageHeading } from '../../../components/PageHeading';
import { Button, ErrorText } from '../../../components/ui';
import { useLeaveHouse } from '../../houses/useHouses';
import { MemberList } from '../../members/MemberList';
import { useHouseContext } from '../HouseLayout';

export function MembersPage() {
  const { house } = useHouseContext();
  const leave = useLeaveHouse();
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeading kicker={`The residents of ${house.name}`} title="Townsfolk" />
      <MemberList houseId={house.id} me={house.membership} />
      {house.membership.role !== 'owner' && (
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-700"
            onClick={() =>
              confirm(`Leave ${house.name}?`) &&
              leave.mutate(house.id, { onSuccess: () => navigate('/', { replace: true }) })
            }
          >
            Leave {house.name}
          </Button>
          <ErrorText error={leave.error} />
        </div>
      )}
    </div>
  );
}
