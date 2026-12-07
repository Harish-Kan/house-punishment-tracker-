// The current user's open punishments, as taped-up paper notices.

import { ErrorText } from '../../components/ui';
import { timeAgo } from '../../lib/format';
import { useWheelController } from '../wheel/WheelController';
import { useHouseLookup, useMarkDone, useSpins } from './useSpins';

export function MyPunishments({ houseId, userId }: { houseId: string; userId: string }) {
  const spins = useSpins(houseId);
  const { punishmentOf } = useHouseLookup(houseId);
  const markDone = useMarkDone();
  const wheel = useWheelController();
  const mine = spins.data?.filter((s) => s.userId === userId && s.status !== 'confirmed') ?? [];

  if (!mine.length) return <p className="text-lg italic">Your record is clean. For now.</p>;

  return (
    <>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {mine.map((s, i) => {
          const p = punishmentOf(s.punishmentId);
          return (
            <article key={s.id} className={`notice flex flex-col ${i % 2 ? 'rotate-1' : '-rotate-1'}`}>
              <span className="tape" />
              <p className="sf-kicker !tracking-[0.25em]">Sentenced {timeAgo(s.spunAt)}</p>
              <p className="notice-title mt-1">{p?.title ?? 'A forgotten punishment'}</p>
              {p?.description && <p className="mt-2 leading-snug">{p.description}</p>}
              {s.note && s.status === 'assigned' && (
                <p className="mt-3 border-l-2 border-rose-600 pl-2 text-sm italic text-rose-700">Sent back: {s.note}</p>
              )}
              <div className="mt-auto pt-4">
                {s.status === 'done_pending' ? (
                  <span className="ink-stamp">Awaiting proof</span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="sf-btn solid sm"
                      onClick={() => markDone.mutate(s.id)}
                      disabled={markDone.isPending && markDone.variables === s.id}
                    >
                      I served my time
                    </button>
                    {wheel && !s.rerolledFrom && (
                      <button className="sf-btn outline sm" onClick={() => wheel.reroll(s.id)} disabled={wheel.busy}>
                        Reroll (1 left)
                      </button>
                    )}
                  </div>
                )}
                {s.rerolledFrom && <p className="mt-2 text-sm italic text-slate-600">Reroll used.</p>}
              </div>
            </article>
          );
        })}
      </div>
      <ErrorText error={markDone.error} />
    </>
  );
}
