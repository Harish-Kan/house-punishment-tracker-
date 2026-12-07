import { Modal } from '../../components/ui';
import type { Punishment, Spin } from '../../types/models';

interface Props {
  result: { spin: Spin; punishment: Punishment } | null;
  onReroll: () => void;
  onClose: () => void;
}

export function SpinResultModal({ result, onReroll, onClose }: Props) {
  const canReroll = !!result && !result.spin.rerolledFrom;

  return (
    <Modal open={!!result} onClose={onClose}>
      {result && (
        <div className="text-center">
          <p className="sf-kicker">{result.spin.rerolledFrom ? 'The wheel has spoken again' : 'The wheel has spoken'}</p>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.35em] text-slate-600">Your sentence</p>
          <h2 className="mt-1 text-3xl">{result.punishment.title}</h2>
          {result.punishment.description && (
            <p className="mt-2 text-lg italic text-slate-700">{result.punishment.description}</p>
          )}
          <p className="mt-5 text-slate-600">
            {canReroll
              ? "Don't like it? You've got one reroll for this punishment. Use it now, or save it for later under Your Charges."
              : "That was your reroll. This one's yours. Mark it done when you've served your time."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button className="sf-btn solid w-full" onClick={onClose}>
              I accept my fate
            </button>
            {canReroll && (
              <button className="sf-btn outline w-full" onClick={onReroll}>
                Reroll (1 left)
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
