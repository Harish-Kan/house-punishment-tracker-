// Edit a poster's text with a live preview. Blank fields fall back to the defaults.

import { useState } from 'react';
import { Button, ErrorText, Input, Modal, TextArea } from '../../components/ui';
import { POSTER_LIMITS, type PosterText } from '../../types/models';
import { resolvePoster } from './posterDefaults';
import { useUpdatePoster } from './useBounty';
import { WantedPoster } from './WantedPoster';

interface Props {
  houseId: string;
  userId: string;
  current: PosterText | null;
  defaults: PosterText;
  sentences: string[];
  photoUrl: string | null;
  onClose: () => void;
}

const FIELDS: { key: keyof PosterText; label: string; multiline?: boolean }[] = [
  { key: 'name', label: 'Name' },
  { key: 'alias', label: 'Alias (under the name)' },
  { key: 'tagline', label: 'Tagline (under WANTED)' },
  { key: 'crime', label: 'Crime', multiline: true },
  { key: 'footer', label: 'Footer' },
];

export function EditPosterModal({ houseId, userId, current, defaults, sentences, photoUrl, onClose }: Props) {
  const update = useUpdatePoster(houseId);
  const [draft, setDraft] = useState<PosterText>(current ?? { name: '', alias: '', tagline: '', crime: '', footer: '' });
  const set = (key: keyof PosterText, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <Modal open onClose={onClose} title="Edit wanted poster" size="lg">
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="sunfaded shrink-0 p-4">
          <WantedPoster text={resolvePoster(draft, defaults)} sentences={sentences} photoUrl={photoUrl} />
        </div>

        <form
          className="w-full space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate({ userId, poster: draft }, { onSuccess: onClose });
          }}
        >
          {FIELDS.map(({ key, label, multiline }) => {
            const props = {
              label,
              value: draft[key],
              placeholder: defaults[key],
              maxLength: POSTER_LIMITS[key],
            };
            return multiline ? (
              <TextArea key={key} {...props} rows={3} onChange={(e) => set(key, e.target.value)} />
            ) : (
              <Input key={key} {...props} onChange={(e) => set(key, e.target.value)} />
            );
          })}
          <p className="text-xs text-slate-500">
            Leave a field blank to use the default. Sentences come from the wheel and can't be changed.
          </p>
          <ErrorText error={update.error} />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" loading={update.isPending}>
              Save poster
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            {current && (
              <Button
                type="button"
                variant="ghost"
                className="ml-auto"
                onClick={() => update.mutate({ userId, poster: null }, { onSuccess: onClose })}
              >
                Reset to default
              </Button>
            )}
          </div>
        </form>
      </div>
    </Modal>
  );
}
