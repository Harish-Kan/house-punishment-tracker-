// Presentational SVG wheel, styled like an old saloon wheel of fortune:
// dark wooden rim, brass studs, faded paint. The parent owns `rotation`.

import type { Punishment } from '../../types/models';
import { buildSlices, polar, sliceColor, slicePath } from './wheelMath';

const SIZE = 300;
const C = SIZE / 2;
const R = C - 16; // painted face
const STUDS = 24;

const truncate = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

interface Props {
  punishments: Punishment[];
  rotation: number;
  durationMs: number;
  onSpinEnd?: () => void;
}

export function Wheel({ punishments, rotation, durationMs, onSpinEnd }: Props) {
  const slices = buildSlices(punishments.map((p) => p.weight));

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]">
      {/* pointer */}
      <svg viewBox="0 0 40 44" className="absolute left-1/2 top-0 z-10 w-10 -translate-x-1/2 -translate-y-2 drop-shadow-md" aria-hidden>
        <path d="M4 4 H36 L20 40 Z" fill="#33230f" stroke="#c8962e" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="20" cy="12" r="3.5" fill="#c8962e" />
      </svg>

      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full drop-shadow-[0_14px_18px_rgba(51,35,15,0.45)]"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: `transform ${durationMs}ms cubic-bezier(0.15, 0.7, 0.1, 1)`,
        }}
        onTransitionEnd={onSpinEnd}
        role="img"
        aria-label={`Punishment wheel with ${punishments.length} options`}
      >
        <defs>
          <radialGradient id="wheel-fade" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity="0.28" />
            <stop offset="70%" stopColor="#fff6dc" stopOpacity="0" />
            <stop offset="100%" stopColor="#3a2412" stopOpacity="0.35" />
          </radialGradient>
        </defs>

        {/* wooden rim */}
        <circle cx={C} cy={C} r={C - 1} fill="#4a2f1f" />
        <circle cx={C} cy={C} r={C - 1} fill="none" stroke="#2a190c" strokeWidth={2} />
        <circle cx={C} cy={C} r={R + 3} fill="none" stroke="#c8962e" strokeWidth={1.5} />
        {Array.from({ length: STUDS }, (_, i) => {
          const [x, y] = polar(C, C - 8, (i * 360) / STUDS);
          return <circle key={i} cx={x} cy={y} r={2.4} fill="#d9ad4f" stroke="#7a5520" strokeWidth={0.6} />;
        })}

        {/* painted slices */}
        {punishments.length === 1 ? (
          <circle cx={C} cy={C} r={R} fill={sliceColor(0)} />
        ) : (
          slices.map((s, i) => (
            <path key={punishments[i].id} d={slicePath(C, R, s)} fill={sliceColor(i)} stroke="#f3e2bd" strokeWidth={1.2} />
          ))
        )}
        <circle cx={C} cy={C} r={R} fill="url(#wheel-fade)" />

        {/* labels: flipped on the left half so they never read upside down */}
        {slices.map((s, i) => {
          const mid = (s.start + s.end) / 2;
          const [x, y] = polar(C, R * 0.6, mid);
          const span = s.end - s.start;
          const angle = mid - 90 + (mid > 180 ? 180 : 0);
          return (
            <text
              key={punishments[i].id}
              x={x}
              y={y}
              transform={`rotate(${angle} ${x} ${y})`}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fbf3df"
              fontFamily="'EB Garamond', Georgia, serif"
              fontSize={span < 25 ? 10 : 12.5}
              fontWeight={600}
              style={{ fontVariant: 'small-caps', letterSpacing: '0.04em' }}
            >
              {truncate(punishments[i].title, span < 25 ? 12 : 20)}
            </text>
          );
        })}

        {/* hub */}
        <circle cx={C} cy={C} r={20} fill="#4a2f1f" stroke="#c8962e" strokeWidth={2} />
        <circle cx={C} cy={C} r={7} fill="#d9ad4f" />
      </svg>
    </div>
  );
}
