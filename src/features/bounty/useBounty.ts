import { api } from '../../data';
import { useApiMutation } from '../../lib/queries';
import type { PosterText } from '../../types/models';

export const useUpdatePoster = (houseId: string) =>
  useApiMutation(({ userId, poster }: { userId: string; poster: PosterText | null }) =>
    api.updatePoster(houseId, userId, poster),
  );
