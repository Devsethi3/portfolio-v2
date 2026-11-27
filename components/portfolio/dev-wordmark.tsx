import { useId } from "react"

export function DevWordmark() {
  const id = useId().replace(/:/g, "")

  return (
    <svg
      role="img"
      aria-label="DEV"
      width="56"
      height="27"
      viewBox="0 0 66 32"
      className="overflow-visible text-foreground -ml-1"
      fill="currentColor"
    >
      <defs>
        <filter id={`blob-${id}`} x="-30%" y="-50%" width="160%" height="200%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          {/* densify the core while keeping the soft falloff */}
          <feColorMatrix
            in="blur"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 2.6 -0.6"
          />
        </filter>
      </defs>

      <g filter={`url(#blob-${id})`}>
        {/* D: solid rounded blob */}
        <path d="M7 7 H13 C21 7 25.5 11 25.5 16 C25.5 21 21 25 13 25 H7 Z" />

        {/* E: solid blob with two small notches on the right */}
        <path d="M29 7.5 H41 Q42.5 7.5 42.5 9.5 V11.8 H37.5 V14.2 H41 V17.8 H37.5 V20.2 H42.5 V22.5 Q42.5 24.5 41 24.5 H29 Z" />

        {/* V: solid blob with a small dip at the top center */}
        <path d="M45 8.5 Q45 7 46.5 7 H51 Q52.6 7 53 9 L53.5 12 L54 9 Q54.4 7 56 7 H60.5 Q62 7 62 8.5 L57 23.5 Q56 25.5 53.5 25.5 Q51 25.5 50 23.5 Z" />
      </g>
    </svg>
  )
}