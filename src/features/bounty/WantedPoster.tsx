// A single wanted poster. Pure presentation: give it resolved text and it renders.

import type { PosterText } from '../../types/models';

interface Props {
  text: PosterText;
  /** Open punishments. Empty = clean record. */
  sentences: string[];
  photoUrl?: string | null;
  /** Optional ink stamp across the poster, e.g. "Awaiting proof". */
  stamp?: { label: string; tone?: 'red' | 'green' };
  /** Alternate stain layout so neighbouring posters don't look identical. */
  variant?: number;
}

const MAX_SENTENCES = 3;

export function WantedPoster({ text, sentences, photoUrl, stamp, variant = 0 }: Props) {
  return (
    <div className="poster-wrap">
      <span className="tape top" />
      {variant % 2 === 0 && <span className="tape corner" />}
      <article className={`poster ${variant % 2 ? 'alt' : ''}`}>
        <div className="poster-wanted">WANTED</div>
        <div className="poster-tagline">{text.tagline}</div>

        <div className="poster-photo">
          {photoUrl ? <img src={photoUrl} alt={`Photo of ${text.name}`} /> : <Silhouette />}
        </div>

        <div className="poster-name">{text.name}</div>
        <div className="poster-alias">{text.alias}</div>
        <p className="poster-crime">{text.crime}</p>

        <div className="poster-sentence">
          <small>{sentences.length > 1 ? `Sentences (${sentences.length})` : 'Sentence'}</small>
          {sentences.length === 0 ? (
            <em>No outstanding charges</em>
          ) : (
            <>
              {sentences.slice(0, MAX_SENTENCES).map((s, i) => (
                <strong key={i} className="block">
                  {s}
                </strong>
              ))}
              {sentences.length > MAX_SENTENCES && <em>…and {sentences.length - MAX_SENTENCES} more</em>}
            </>
          )}
        </div>

        <div className="poster-footer">{text.footer}</div>
      </article>
      {stamp && <span className={`stamp ${stamp.tone === 'green' ? 'paid' : ''}`}>{stamp.label}</span>}
    </div>
  );
}

/** Faded sepia outline standing in for a photo. */
function Silhouette() {
  return (
    <svg viewBox="0 0 100 90" width="120" height="108" fill="#6b5236" opacity="0.22">
      {/* hat */}
      <path d="M22 30 Q50 22 78 30 L72 26 Q66 6 50 8 Q34 6 28 26 Z" />
      <ellipse cx="50" cy="30" rx="34" ry="4" />
      {/* head + shoulders */}
      <ellipse cx="50" cy="44" rx="15" ry="17" />
      <path d="M14 90 Q16 64 50 62 Q84 64 86 90 Z" />
    </svg>
  );
}
