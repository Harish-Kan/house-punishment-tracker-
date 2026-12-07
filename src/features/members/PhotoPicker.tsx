// Button that lets you pick a photo for someone's wanted posters (yours, or anyone's if you're an admin).

import { useRef, useState } from 'react';
import { Button, ErrorText } from '../../components/ui';
import { resizeImage } from '../../lib/image';
import { useSetMemberPhoto } from './useMembers';

interface Props {
  houseId: string;
  userId: string;
  hasPhoto: boolean;
  label?: string;
}

export function PhotoPicker({ houseId, userId, hasPhoto, label = '📷 Photo' }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const setPhoto = useSetMemberPhoto(houseId);
  const [resizeError, setResizeError] = useState<unknown>(null);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setResizeError(null);
    try {
      const dataUrl = await resizeImage(file);
      setPhoto.mutate({ userId, photoUrl: dataUrl });
    } catch (e) {
      setResizeError(e);
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  return (
    <span className="inline-flex flex-col items-center">
      <span className="flex gap-1">
        <Button size="sm" variant="secondary" loading={setPhoto.isPending} onClick={() => input.current?.click()}>
          {label}
        </Button>
        {hasPhoto && (
          <Button size="sm" variant="ghost" onClick={() => setPhoto.mutate({ userId, photoUrl: null })} title="Remove photo">
            ✕
          </Button>
        )}
      </span>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      <ErrorText error={resizeError ?? setPhoto.error} />
    </span>
  );
}
