import { useState } from 'react';
import { Button, Card, ErrorText } from '../../components/ui';
import { inviteLink } from '../../lib/inviteCode';
import { useRegenerateInvite } from '../houses/useHouses';

export function InvitePanel({ houseId, code }: { houseId: string; code: string }) {
  const regenerate = useRegenerateInvite();
  const [copied, setCopied] = useState(false);
  const link = inviteLink(code);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card title="Invite housemates">
      <p className="mb-2 text-sm text-slate-600">Share this link or code. You'll still need to approve each person.</p>
      <div className="font-slab mb-3 border border-dashed border-slate-600/60 bg-white/50 p-3 text-center text-3xl tracking-[0.3em] [font-variant:normal]">{code}</div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}>{copied ? 'Copied!' : 'Copy invite link'}</Button>
        <Button
          variant="secondary"
          loading={regenerate.isPending}
          onClick={() => confirm('Make a new code? The old link will stop working.') && regenerate.mutate(houseId)}
        >
          New code
        </Button>
      </div>
      <ErrorText error={regenerate.error} />
    </Card>
  );
}
