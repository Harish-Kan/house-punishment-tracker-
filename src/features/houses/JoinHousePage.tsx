import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, ErrorText } from '../../components/ui';
import { useInvitePreview, useMyHouses, useRequestJoin } from './useHouses';

export function JoinHousePage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const preview = useInvitePreview(code);
  const myHouses = useMyHouses();
  const join = useRequestJoin();

  const existing = myHouses.data?.find((h) => h.id === preview.data?.houseId);

  return (
    <div className="mx-auto max-w-md pt-8">
      <Card title="Join a house">
        {preview.isLoading && <p className="text-sm text-slate-500">Checking invite…</p>}
        {preview.error && (
          <>
            <ErrorText error={preview.error} />
            <Link to="/" className="mt-3 inline-block text-sm text-indigo-700 hover:underline">
              Back to your houses
            </Link>
          </>
        )}
        {preview.data && (
          <div className="space-y-4">
            <p>
              You've been invited to <strong>{preview.data.houseName}</strong>.
            </p>
            {existing?.membership.status === 'active' ? (
              <Button onClick={() => navigate(`/house/${existing.id}`)}>You're already in. Open house</Button>
            ) : existing?.membership.status === 'pending' || join.isSuccess ? (
              <p className="border-l-2 border-amber-800 bg-white/40 p-3 italic text-amber-800">
                Request sent. An admin of the house needs to approve you before you can see it.
              </p>
            ) : (
              <Button loading={join.isPending} onClick={() => join.mutate(code)}>
                Request to join
              </Button>
            )}
            <ErrorText error={join.error} />
          </div>
        )}
      </Card>
    </div>
  );
}
