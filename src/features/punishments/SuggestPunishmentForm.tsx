// Members' entries become suggestions; admins' go straight onto the wheel (enforced in the data layer).

import { useState, type FormEvent } from 'react';
import { Button, Card, ErrorText, Input, TextArea } from '../../components/ui';
import { canModerate } from '../../lib/permissions';
import type { HouseMember } from '../../types/models';
import { useSuggestPunishment } from './usePunishments';

export function SuggestPunishmentForm({ houseId, me }: { houseId: string; me: HouseMember }) {
  const suggest = useSuggestPunishment(houseId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState(1);
  const [done, setDone] = useState(false);
  const isAdmin = canModerate(me);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    suggest.mutate(
      { title, description, weight },
      {
        onSuccess: () => {
          setTitle('');
          setDescription('');
          setWeight(1);
          setDone(true);
          setTimeout(() => setDone(false), 2500);
        },
      },
    );
  };

  return (
    <Card title={isAdmin ? 'Add a punishment' : 'Suggest a punishment'}>
      <form onSubmit={onSubmit} className="space-y-2">
        <Input placeholder="e.g. Clean the fridge" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} />
        <TextArea
          placeholder="Details (optional)"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
        />
        <label className="flex items-center gap-3 text-sm">
          <span className="text-slate-700">Chance on the wheel</span>
          <input type="range" min={1} max={5} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
          <span className="w-6 font-mono">×{weight}</span>
        </label>
        <Button type="submit" loading={suggest.isPending} disabled={!title.trim()}>
          {isAdmin ? 'Add to wheel' : 'Send for approval'}
        </Button>
        {done && (
          <p className="text-sm text-emerald-700">{isAdmin ? 'Added to the wheel.' : 'Sent. An admin will review it.'}</p>
        )}
        <ErrorText error={suggest.error} />
      </form>
    </Card>
  );
}
