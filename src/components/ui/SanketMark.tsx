import { useId } from 'react';

/** The SANKET "S-signal" mark: an S-curve threading three echelon nodes. */
export function SanketMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  const gid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M44 19.5C44 16.46 41.54 14 38.5 14H24.5C19.81 14 16 17.81 16 22.5C16 27.19 19.81 31 24.5 31H39.5C44.19 31 48 34.81 48 39.5C48 44.19 44.19 48 39.5 48H25.5C22.46 48 20 45.54 20 42.5"
        stroke={mono ? 'currentColor' : `url(#s-grad-${gid})`}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {mono ? null : (
        <>
          <circle cx="44" cy="19.5" r="4.5" fill="#0F6B5F" />
          <circle cx="32" cy="31" r="4.5" fill="#0F6B5F" />
          <circle cx="20" cy="42.5" r="4.5" fill="#15181D" />
          <defs>
            <linearGradient
              id={`s-grad-${gid}`}
              x1="16"
              y1="14"
              x2="48"
              y2="48"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#0F6B5F" />
              <stop offset="0.5" stopColor="#0F6B5F" />
              <stop offset="1" stopColor="#0F6B5F" />
            </linearGradient>
          </defs>
        </>
      )}
    </svg>
  );
}
