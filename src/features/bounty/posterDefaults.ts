import type { PosterText } from '../../types/models';

const ALIASES = [
  'the Chore Dodger',
  'the Sink Bandit',
  'the Dust Devil',
  'the Mess Maker',
  'the Bin Outlaw',
  'the Laundry Phantom',
  'the Crumb Rustler',
  'the Kitchen Desperado',
];

/** Stable pick per person, so a poster's default alias doesn't change on every render. */
function aliasFor(userId: string): string {
  let h = 0;
  for (const ch of userId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ALIASES[h % ALIASES.length];
}

export function defaultPoster(userId: string, displayName: string, houseName: string, openCount: number): PosterText {
  return {
    name: displayName,
    alias: aliasFor(userId),
    tagline: 'Dead or alive',
    crime: openCount
      ? 'Wanted for crimes against the house and the peace of the kitchen.'
      : `Currently keeping the peace in ${houseName}. Keep an eye on them.`,
    footer: `Notify any admin of ${houseName}`,
  };
}

/** Custom text wins field by field; blank fields fall back to the defaults. */
export function resolvePoster(custom: PosterText | null, defaults: PosterText): PosterText {
  if (!custom) return defaults;
  return {
    name: custom.name || defaults.name,
    alias: custom.alias || defaults.alias,
    tagline: custom.tagline || defaults.tagline,
    crime: custom.crime || defaults.crime,
    footer: custom.footer || defaults.footer,
  };
}
