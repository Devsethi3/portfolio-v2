"use client"

import { play } from "cuelume"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { useRef, useState, type ComponentType, type ReactNode } from "react"
import {
  firePath,
  flashPath,
  headphoneBandPath,
  headphoneLeftCupPath,
  leafFlamePath,
  leafPath,
  musicFlagPath,
  musicHeadPath,
  volumeFarWavePath,
  volumeMuteDownPath,
  volumeMuteUpPath,
  volumeNearWavePath,
  volumeSpeakerPath,
} from "@/components/icons"
import { SunMoonMorph } from "@/components/soft-icons/sun-moon-morph"

type MorphProps = {
  active: boolean
  transition: Transition
  reducedMotion: boolean
}

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

const puff = {
  fill: "currentColor",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinejoin: "round",
} as const

const spring = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.65 }

function IconFrame({ children }: { children: ReactNode }) {
  return (
    <svg width="30" height="30" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      {children}
    </svg>
  )
}

const menuTop = "M 3.5 6.4 L 14.5 6.4"
const menuBottom = "M 3.5 11.6 L 10.7 11.6"
const cancelTop = "M 4.4 4.4 L 13.6 13.6"
const cancelBottom = "M 4.4 13.6 L 13.6 4.4"

function MenuMorph({ active, transition }: MorphProps) {
  return (
    <IconFrame>
      <motion.path {...line} strokeWidth={2} d={menuTop} initial={false} animate={{ d: active ? cancelTop : menuTop }} transition={transition} />
      <motion.path {...line} strokeWidth={2} d={menuBottom} initial={false} animate={{ d: active ? cancelBottom : menuBottom }} transition={transition} />
    </IconFrame>
  )
}

// Matching cubic commands let the triangle itself become the first pause bar.
const playShape =
  "M 5.5 4.1 C 5.5 3.65 5.9 3.42 6.35 3.65 C 8.1 4.72 11.3 6.72 13.48 8.05 C 14.1 8.42 14.35 8.85 14.35 9 C 14.35 9.15 14.1 9.58 13.48 9.95 C 11.3 11.28 8.1 13.28 6.35 14.35 C 5.9 14.58 5.5 14.35 5.5 13.9 C 5.5 10.63 5.5 7.37 5.5 4.1 Z"
const pauseShape =
  "M 5.85 3.6 C 6.6 3.6 7.2 3.8 7.2 4.25 C 7.2 6.75 7.2 9.25 7.2 11.75 C 7.2 13.25 7.2 13.75 7.2 13.75 C 7.2 14.2 6.6 14.4 5.85 14.4 C 5.55 14.4 5.2 14.2 5.2 13.75 C 5.2 10.6 5.2 7.4 5.2 4.25 C 5.2 3.8 5.55 3.6 5.85 3.6 Z"

function PlayMorph({ active, transition }: MorphProps) {
  return (
    <IconFrame>
      <motion.path {...puff} d={playShape} initial={false} animate={{ d: active ? pauseShape : playShape }} transition={transition} />
      <motion.rect
        {...puff}
        x="10.8"
        y="3.6"
        width="0"
        height="10.8"
        rx=".65"
        initial={false}
        animate={{ width: active ? 2 : 0, opacity: active ? 1 : 0 }}
        transition={transition}
      />
    </IconFrame>
  )
}

// Both contours follow the same landmarks: top tip, upper inner edge,
// right tip, bottom, left edge, then back to the top. This keeps the
// crescent's cutout from folding over itself during either direction.
function SunMorph({ active, reducedMotion }: MorphProps) {
  return <SunMoonMorph active={active} reducedMotion={reducedMotion} />
}

function FlashMorph({ active, reducedMotion }: MorphProps) {
  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: "tween", duration: 0.28, ease: [0.45, 0, 0.55, 1] }

  return (
    <IconFrame>
      <motion.path
        {...puff}
        d={flashPath}
        initial={false}
        animate={{ d: active ? firePath : flashPath }}
        transition={transition}
      />
    </IconFrame>
  )
}

const lockedShackle =
  "M 6.2 7.7 L 6.2 6.2 C 6.2 4.65 7.45 3.4 9 3.4 C 10.55 3.4 11.8 4.65 11.8 6.2 L 11.8 7.7"
const unlockedShackle =
  "M 9.5 8 L 9.5 6.1 C 9.5 4.55 10.7 3.3 12.2 3.3 C 13.7 3.3 14.9 4.55 14.9 6.1 L 14.9 8.1"
const lockedBody =
  "M 6.1 7.7 L 11.9 7.7 C 12.81 7.7 13.55 8.44 13.55 9.35 L 13.55 12.85 C 13.55 13.76 12.81 14.5 11.9 14.5 L 6.1 14.5 C 5.19 14.5 4.45 13.76 4.45 12.85 L 4.45 9.35 C 4.45 8.44 5.19 7.7 6.1 7.7 Z"
const unlockedBody =
  "M 5.1 8 L 10.1 8 C 10.98 8 11.7 8.72 11.7 9.6 L 11.7 12.7 C 11.7 13.58 10.98 14.3 10.1 14.3 L 5.1 14.3 C 4.22 14.3 3.5 13.58 3.5 12.7 L 3.5 9.6 C 3.5 8.72 4.22 8 5.1 8 Z"

function LockMorph({ active, transition }: MorphProps) {
  return (
    <IconFrame>
      <motion.path {...line} d={lockedShackle} initial={false} animate={{ d: active ? unlockedShackle : lockedShackle }} transition={transition} />
      <motion.path {...puff} d={lockedBody} initial={false} animate={{ d: active ? unlockedBody : lockedBody }} transition={transition} />
    </IconFrame>
  )
}

const expandShape =
  "M 10.6 7.4 L 14.2 3.8 M 9.9 3.8 L 14.2 3.8 L 14.2 8.1 M 7.4 10.6 L 3.8 14.2 M 8.1 14.2 L 3.8 14.2 L 3.8 9.9"
const collapseShape =
  "M 14.2 3.8 L 10.3 7.7 M 13.4 7.7 L 10.3 7.7 L 10.3 4.6 M 3.8 14.2 L 7.7 10.3 M 4.6 10.3 L 7.7 10.3 L 7.7 13.4"

function ExpandMorph({ active, transition }: MorphProps) {
  return (
    <IconFrame>
      <motion.path {...line} d={expandShape} initial={false} animate={{ d: active ? collapseShape : expandShape }} transition={transition} />
    </IconFrame>
  )
}

function MusicMorph({ active, reducedMotion }: MorphProps) {
  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: "tween", duration: 0.2, ease: [0.25, 0.75, 0.35, 1] }

  return (
    <IconFrame>
      <motion.path fill="currentColor" d={musicFlagPath} initial={false} animate={{ d: active ? headphoneBandPath : musicFlagPath }} transition={transition} />
      <motion.path fill="currentColor" d={musicHeadPath} initial={false} animate={{ d: active ? headphoneLeftCupPath : musicHeadPath }} transition={transition} />
    </IconFrame>
  )
}

function LeafMorph({ active, reducedMotion }: MorphProps) {
  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: "tween", duration: 0.18, ease: [0.45, 0, 0.55, 1] }

  return (
    <IconFrame>
      <motion.path fill="currentColor" fillRule="evenodd" d={leafPath} initial={false} animate={{ d: active ? leafFlamePath : leafPath }} transition={transition} />
    </IconFrame>
  )
}

function VolumeMorph({ active, reducedMotion }: MorphProps) {
  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: "tween", duration: 0.28, ease: [0.45, 0, 0.55, 1] }

  return (
    <IconFrame>
      <path {...puff} d={volumeSpeakerPath} />
      <motion.path {...line} d={volumeNearWavePath} initial={false} animate={{ d: active ? volumeMuteDownPath : volumeNearWavePath }} transition={transition} />
      <motion.path {...line} d={volumeFarWavePath} initial={false} animate={{ d: active ? volumeMuteUpPath : volumeFarWavePath }} transition={transition} />
    </IconFrame>
  )
}

const icons: { name: string; alternate: string; Icon: ComponentType<MorphProps> }[] = [
  { name: "Menu", alternate: "Cancel", Icon: MenuMorph },
  { name: "Play", alternate: "Pause", Icon: PlayMorph },
  { name: "Sun", alternate: "Moon", Icon: SunMorph },
  { name: "Flash", alternate: "Fire", Icon: FlashMorph },
  { name: "Lock", alternate: "Unlock", Icon: LockMorph },
  { name: "Expand", alternate: "Collapse", Icon: ExpandMorph },
  { name: "Music", alternate: "Headphones", Icon: MusicMorph },
  { name: "Leaf", alternate: "Fire", Icon: LeafMorph },
  { name: "Volume", alternate: "Muted volume", Icon: VolumeMorph },
]

function MorphingIconButton({ name, alternate, Icon }: (typeof icons)[number]) {
  const [active, setActive] = useState(false)
  const lastSelectCue = useRef(-Infinity)
  const reducedMotion = useReducedMotion() === true
  const transition: Transition = reducedMotion ? { duration: 0 } : spring

  const handleClick = () => {
    const now = performance.now()
    if (now - lastSelectCue.current >= 50) {
      lastSelectCue.current = now
      play("select", {
        emphasis: "subtle",
        direction: active ? "back" : "forward",
      })
    }
    setActive((value) => !value)
  }

  return (
    <button
      type="button"
      aria-label={active ? `Return to ${name} icon` : `Morph ${name} icon to ${alternate}`}
      aria-pressed={active}
      onClick={handleClick}
      className="mx-auto grid size-11 place-items-center rounded-lg text-foreground outline-none focus-visible:ring-2 focus-visible:ring-foreground/70 focus-visible:ring-offset-4 focus-visible:ring-offset-muted"
    >
      <Icon active={active} transition={transition} reducedMotion={reducedMotion} />
    </button>
  )
}

export function SoftIconsLab() {
  return (
    <div className="w-full max-w-[360px] text-foreground">
      <div className="grid grid-cols-3 gap-x-4 gap-y-8">
        {icons.map((icon) => (
          <MorphingIconButton key={icon.name} {...icon} />
        ))}
      </div>
    </div>
  )
}
