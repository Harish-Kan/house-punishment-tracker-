// Spin flow:
//   1. ask the data layer to spin (it picks the result, like the future spin_wheel RPC)
//   2. rotate the wheel so it lands on that result
//   3. show the result when the animation ends; it can be rerolled once
//
// Renders the wheel on the right and `children` (the page's intro text) + spin button on the left,
// and provides a WheelController so "Your Charges" can trigger rerolls on this wheel.

import { useRef, useState, type ReactNode } from 'react';
import { ErrorText } from '../../components/ui';
import { api } from '../../data';
import { useApiMutation } from '../../lib/queries';
import type { Punishment, Spin } from '../../types/models';
import { usePunishments } from '../punishments/usePunishments';
import { SpinResultModal } from './SpinResultModal';
import { Wheel } from './Wheel';
import { WheelControllerContext } from './WheelController';
import { buildSlices, targetRotation } from './wheelMath';

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface Result {
  spin: Spin;
  punishment: Punishment;
}

interface Props {
  houseId: string;
  /** Intro text shown above the spin button. */
  intro?: ReactNode;
  /** Rest of the page; can use the wheel via useWheelController(). */
  children?: ReactNode;
}

export function SpinPanel({ houseId, intro, children }: Props) {
  const punishments = usePunishments(houseId);
  const active = punishments.data?.filter((p) => p.status === 'active') ?? [];

  // Freeze the slices while spinning so a background refetch can't reshuffle the wheel mid-spin.
  const [frozen, setFrozen] = useState<Punishment[] | null>(null);
  const shown = frozen ?? active;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const pending = useRef<Result | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const durationMs = prefersReducedMotion() ? 300 : 4500;

  const spin = useApiMutation(() => api.spin(houseId));
  const reroll = useApiMutation((spinId: string) => api.reroll(spinId));
  const busy = spinning || spin.isPending || reroll.isPending;

  /** Rotate the wheel onto the spin's punishment, then show the result. */
  const animateTo = (snapshot: Punishment[], s: Spin) => {
    const index = snapshot.findIndex((p) => p.id === s.punishmentId);
    if (index === -1) return; // list changed underneath us; the feed still shows the result
    const slice = buildSlices(snapshot.map((p) => p.weight))[index];
    pending.current = { spin: s, punishment: snapshot[index] };
    setFrozen(snapshot);
    setSpinning(true);
    setRotation((r) => targetRotation(r, slice));
  };

  const onSpin = () => {
    const snapshot = active;
    spin.mutate(undefined, { onSuccess: (s) => animateTo(snapshot, s) });
  };

  const onReroll = (spinId: string) => {
    if (busy) return;
    setResult(null);
    wheelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const snapshot = active;
    reroll.mutate(spinId, { onSuccess: (s) => animateTo(snapshot, s) });
  };

  const onSpinEnd = () => {
    if (!spinning) return;
    setSpinning(false);
    setResult(pending.current);
    setFrozen(null);
  };

  return (
    <WheelControllerContext.Provider value={{ reroll: onReroll, busy }}>
      <section className="sf-section sf-pad grid items-center gap-10 py-14 md:grid-cols-[1fr_1.1fr]">
        <div>
          {intro}
          <div className="mt-8">
            <button className="sf-btn solid lg" onClick={onSpin} disabled={busy || !shown.length}>
              {spinning ? 'The wheel turns…' : 'Spin the wheel'}
            </button>
            <p className="mt-3 italic text-slate-600">Every punishment comes with one reroll. Use it wisely.</p>
            {!shown.length && <p className="mt-3 italic">The wheel is empty. Suggest some punishments first.</p>}
            <ErrorText error={spin.error ?? reroll.error} />
          </div>
        </div>

        <div ref={wheelRef}>
          {shown.length ? (
            <Wheel punishments={shown} rotation={rotation} durationMs={durationMs} onSpinEnd={onSpinEnd} />
          ) : (
            <div className="notice mx-auto max-w-xs rotate-2 text-center">
              <span className="tape" />
              <p className="notice-title">No wheel yet</p>
              <p className="mt-2">Add punishments below to build the wheel.</p>
            </div>
          )}
        </div>
      </section>

      <SpinResultModal
        result={result}
        onReroll={() => result && onReroll(result.spin.id)}
        onClose={() => setResult(null)}
      />
      {children}
    </WheelControllerContext.Provider>
  );
}
