// The full-size poster for one housemate, with everything you can do to it.

import { Button, ErrorText, Modal } from '../../components/ui';
import { canSetPhoto } from '../../lib/permissions';
import type { HouseMember, MemberWithProfile, PosterText, Spin } from '../../types/models';
import { PhotoPicker } from '../members/PhotoPicker';
import { useMarkDone } from '../tracking/useSpins';
import { WantedPoster } from './WantedPoster';

interface Props {
  member: MemberWithProfile;
  me: HouseMember;
  text: PosterText;
  open: Spin[];
  sentenceOf: (s: Spin) => string;
  stamp?: { label: string; tone?: 'red' | 'green' };
  onEdit: () => void;
  onClose: () => void;
}

export function PosterDetailModal({ member, me, text, open, sentenceOf, stamp, onEdit, onClose }: Props) {
  const markDone = useMarkDone();
  const isMine = member.userId === me.userId;
  const toDo = open.filter((s) => s.status === 'assigned');

  return (
    <Modal open onClose={onClose} size="lg">
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="sunfaded shrink-0 p-6">
          <div className="rotate-1">
            <WantedPoster text={text} sentences={open.map(sentenceOf)} photoUrl={member.photoUrl} stamp={stamp} />
          </div>
        </div>

        <div className="w-full space-y-4">
          <div>
            <h2 className="text-xl font-bold">{member.profile.displayName}</h2>
            <p className="text-sm text-slate-500">
              {open.length === 0 ? 'Clean record. Nothing owed.' : `${open.length} open punishment${open.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {open.length > 0 && (
            <ul className="space-y-2">
              {open.map((s) => (
                <li key={s.id} className="border border-slate-500/40 bg-white/40 p-2">
                  <div className="flex items-center justify-between gap-2">
                    <strong>{sentenceOf(s)}</strong>
                    {s.status === 'done_pending' ? (
                      <span className="text-xs text-amber-700">Awaiting proof</span>
                    ) : isMine ? (
                      <Button
                        size="sm"
                        onClick={() => markDone.mutate(s.id)}
                        loading={markDone.isPending && markDone.variables === s.id}
                      >
                        I did it ✓
                      </Button>
                    ) : (
                      <span className="text-xs text-rose-700">To do</span>
                    )}
                  </div>
                  {s.note && s.status === 'assigned' && <p className="mt-1 text-xs text-rose-700">Sent back: {s.note}</p>}
                </li>
              ))}
            </ul>
          )}
          {isMine && toDo.length === 0 && open.length > 0 && (
            <p className="text-sm text-slate-500">Waiting on an admin to confirm.</p>
          )}
          <ErrorText error={markDone.error} />

          <div className="flex flex-wrap items-start gap-2 border-t border-slate-200 pt-4">
            <Button variant="secondary" size="sm" onClick={onEdit}>
              ✏️ Edit poster text
            </Button>
            {canSetPhoto(me, member.userId) && (
              <PhotoPicker houseId={member.houseId} userId={member.userId} hasPhoto={!!member.photoUrl} label="📷 Change photo" />
            )}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
