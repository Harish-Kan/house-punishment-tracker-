/** Sheriff's star in a ring, used as the app logo. */
export function StarBadge({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="none" stroke="#4a2f1f" strokeWidth="2.5" />
      <path
        d="M20 7.5 L23.3 15.6 L32 16.2 L25.3 21.8 L27.5 30.3 L20 25.6 L12.5 30.3 L14.7 21.8 L8 16.2 L16.7 15.6 Z"
        fill="#4a2f1f"
      />
    </svg>
  );
}
