// Small wanted poster for the "Now Posted" grid. Clicking it opens the full poster.

import type { PosterText } from '../../types/models';

interface Props {
  text: PosterText;
  sentences: string[];
  photoUrl?: string | null;
  stamp?: { label: string; tone?: 'red' | 'green' };
  tilt: number;
  onOpen: () => void;
}

const TILTS = [-1.6, 1.2, -0.6, 1.8, -1.1, 0.7];

export function PosterCard({ text, sentences, photoUrl, stamp, tilt, onOpen }: Props) {
  const line =
    sentences.length === 0
      ? 'No outstanding charges'
      : sentences.length === 1
        ? sentences[0]
        : `${sentences[0]} (+${sentences.length - 1} more)`;

  return (
    <button
      type="button"
      className="poster-card"
      style={{ transform: `rotate(${TILTS[tilt % TILTS.length]}deg)` }}
      onClick={onOpen}
      aria-label={`Open ${text.name}'s wanted poster`}
    >
      <span className="tape top" />
      <span className="poster-card-wanted">WANTED</span>
      <span className="poster-card-photo">
        {photoUrl ? <img src={photoUrl} alt="" /> : <CardSilhouette />}
      </span>
      <span className="poster-card-name">{text.name}</span>
      <span className="poster-card-alias">{text.alias}</span>
      <span className="poster-card-line">{line}</span>
      {stamp && <span className={`stamp ${stamp.tone === 'green' ? 'paid' : ''}`}>{stamp.label}</span>}
    </button>
  );
}

function CardSilhouette() {
  return (
    <svg viewBox="0 0 100 90" width="70%" fill="#6b5236" opacity="0.18" aria-hidden>
      <path d="M22 30 Q50 22 78 30 L72 26 Q66 6 50 8 Q34 6 28 26 Z" />
      <ellipse cx="50" cy="30" rx="34" ry="4" />
      <ellipse cx="50" cy="44" rx="15" ry="17" />
      <path d="M14 90 Q16 64 50 62 Q84 64 86 90 Z" />
    </svg>
  );
}
