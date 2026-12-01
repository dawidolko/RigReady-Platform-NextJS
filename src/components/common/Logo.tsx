/*
 * The RigReady mark: a graphics card outline with a lit check in its fan,
 * followed by the name. The mark is decorative; the link text names the site.
 */

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect
          x="1.5"
          y="6.5"
          width="29"
          height="19"
          rx="4"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.2"
        />
        <circle cx="12" cy="16" r="6" fill="none" stroke="var(--text)" strokeWidth="2" />
        <path
          d="M9.3 16.2l2 2 3.6-4"
          fill="none"
          stroke="var(--great)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 12h5M21.5 16h5M21.5 20h5"
          stroke="var(--text)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--text)]">
        RigReady
      </span>
    </span>
  );
}
