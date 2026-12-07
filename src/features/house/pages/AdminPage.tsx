import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageHeading } from '../../../components/PageHeading';
import { Tabs } from '../../../components/ui';
import { canModerate } from '../../../lib/permissions';
import { InvitePanel } from '../../members/InvitePanel';
import { MemberList } from '../../members/MemberList';
import { PendingRequests } from '../../members/PendingRequests';
import { PendingSuggestions } from '../../punishments/PendingSuggestions';
import { PunishmentList } from '../../punishments/PunishmentList';
import { PendingConfirmations } from '../../tracking/PendingConfirmations';
import { useHouseContext } from '../HouseLayout';
import { useAdminCounts } from '../useAdminCounts';

type Tab = 'confirmations' | 'punishments' | 'members';

export function AdminPage() {
  const { house } = useHouseContext();
  const me = house.membership;
  const counts = useAdminCounts(house.id, true);
  const [tab, setTab] = useState<Tab>('confirmations');

  if (!canModerate(me)) return <Navigate to={`/house/${house.id}`} replace />;

  return (
    <div>
      <PageHeading kicker="Admins only" title="The Office">
        Approve newcomers and suggestions, and confirm who's really served their sentence.
      </PageHeading>
      <Tabs<Tab>
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'confirmations', label: 'Confirmations', count: counts.confirmations },
          { key: 'punishments', label: 'Punishments', count: counts.suggestions },
          { key: 'members', label: 'Members & invites', count: counts.joins },
        ]}
      />
      {tab === 'confirmations' && <PendingConfirmations houseId={house.id} myUserId={me.userId} />}
      {tab === 'punishments' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <PendingSuggestions houseId={house.id} />
          <PunishmentList houseId={house.id} me={me} />
        </div>
      )}
      {tab === 'members' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <PendingRequests houseId={house.id} />
            <InvitePanel houseId={house.id} code={house.inviteCode} />
          </div>
          <MemberList houseId={house.id} me={me} manage />
        </div>
      )}
    </div>
  );
}
