"use client"

import { motion, type Transition } from "motion/react"

const sunShape =
  "M 9 6.9 C 9.6 6.9 10.16 7.15 10.55 7.55 C 10.9 7.95 11.1 8.45 11.1 9 C 11.1 10.16 10.16 11.1 9 11.1 C 7.84 11.1 6.9 10.16 6.9 9 C 6.9 7.84 7.84 6.9 9 6.9 Z"
const moonShape =
  "M 8.2 4.2 C 7.95 6.1 8.9 7.9 10.5 8.85 C 11.55 9.45 12.55 9.6 13.55 9.35 C 13.2 12 11.35 13.85 9 13.85 C 6.45 13.85 4.35 11.9 4.35 9.35 C 4.35 6.75 5.95 4.55 8.2 4.2 Z"

const sunRays = [
  ["M 9 2.9 L 9 4.45", "M 9 5.2 L 9 5.2"],
  ["M 9 13.55 L 9 15.1", "M 9 12.8 L 9 12.8"],
  ["M 2.9 9 L 4.45 9", "M 5.2 9 L 5.2 9"],
  ["M 13.55 9 L 15.1 9", "M 12.8 9 L 12.8 9"],
  ["M 4.7 4.7 L 5.8 5.8", "M 6.2 6.2 L 6.2 6.2"],
  ["M 12.2 12.2 L 13.3 13.3", "M 11.8 11.8 L 11.8 11.8"],
  ["M 13.3 4.7 L 12.2 5.8", "M 11.8 6.2 L 11.8 6.2"],
  ["M 5.8 12.2 L 4.7 13.3", "M 6.2 11.8 L 6.2 11.8"],
] as const

type SunMoonMorphProps = {
  active: boolean
  reducedMotion?: boolean
  size?: number
}

export function SunMoonMorph({
  active,
  reducedMotion = false,
  size = 30,
}: SunMoonMorphProps) {
  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: "tween", duration: 0.28, ease: [0.45, 0, 0.55, 1] }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <motion.path
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
        d={sunShape}
        initial={false}
        animate={{ d: active ? moonShape : sunShape }}
        transition={transition}
      />
      {sunRays.map(([sun, moon]) => (
        <motion.path
          key={sun}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          d={sun}
          initial={false}
          animate={{ d: active ? moon : sun, opacity: active ? 0 : 1 }}
          transition={transition}
        />
      ))}
    </svg>
  )
}
