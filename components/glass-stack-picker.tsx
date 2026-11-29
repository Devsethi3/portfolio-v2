"use client"

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type PanInfo,
} from "motion/react"
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { play } from "cuelume"
import { cn } from "@/lib/utils"
import { GlassMaterial } from "@/components/ui/glass-material"

type IconKind =
  "case" | "folder" | "shield" | "rupee" | "pin" | "user" | "building"

function StackIcon({ kind }: { kind: IconKind }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-7">
      {kind === "folder" && (
        <>
          <path
            d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2H3Z"
            fill="currentColor"
            opacity=".65"
          />
          <rect
            x="3"
            y="8"
            width="18"
            height="13"
            rx="1.8"
            fill="currentColor"
          />
        </>
      )}
      {kind === "shield" && (
        <>
          <path
            d="M12 2 21 6v6c0 5-5.4 9-9 11-3.6-2-9-6-9-11V6Z"
            fill="currentColor"
            opacity=".48"
          />
          <path d="M12 2v21c3.6-2 9-6 9-11V6Z" fill="currentColor" />
          <path
            d="M12 3 4 6.6V12c0 4.5 4.9 8.2 8 10"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </>
      )}
      {kind === "rupee" && (
        <path
          d="M7 4h12M7 8h12M9 4c9 0 9 9 0 9H7l10 8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {kind === "pin" && (
        <path
          fillRule="evenodd"
          d="M12 2a8 8 0 0 0-8 8c0 5.5 8 13 8 13s8-7.5 8-13a8 8 0 0 0-8-8Zm0 4.5a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z"
          fill="currentColor"
        />
      )}
      {kind === "user" && (
        <>
          <circle cx="12" cy="7.5" r="4" fill="currentColor" />
          <path
            d="M4 20v-2a8 6 0 0 1 16 0v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"
            fill="currentColor"
          />
        </>
      )}
      {kind === "case" && (
        <>
          <path
            d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="3" y="7" width="18" height="14" rx="2" fill="currentColor" />
          <path d="M3 12h18" stroke="var(--spectrum-peach)" strokeWidth="1.5" />
        </>
      )}
      {kind === "building" && (
        <>
          <path
            d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16H4Z"
            fill="currentColor"
            opacity=".6"
          />
          <path
            d="M8 6h2v3H8Zm6 0h2v3h-2Zm-6 5h2v3H8Zm6 0h2v3h-2ZM9 17h6v5H9Z"
            fill="currentColor"
          />
        </>
      )}
    </svg>
  )
}

export type GlassStackItem = {
  value: string
  label: string
  icon: ReactNode
  iconClassName?: string
}

export const glassStackItems: readonly GlassStackItem[] = [
  {
    value: "fraud",
    label: "Fraud & Compliance",
    icon: <StackIcon kind="case" />,
    iconClassName: "bg-spectrum-peach",
  },
  {
    value: "account",
    label: "Account Type check",
    icon: <StackIcon kind="folder" />,
    iconClassName: "bg-[color-mix(in_oklab,var(--info)_78%,var(--card))]",
  },
  {
    value: "policy",
    label: "Policy ID validation",
    icon: <StackIcon kind="shield" />,
    iconClassName: "bg-muted-foreground/50",
  },
  {
    value: "amount",
    label: "Max Amount (₹) Check",
    icon: <StackIcon kind="rupee" />,
    iconClassName:
      "bg-[color-mix(in_oklab,var(--spectrum-violet)_60%,var(--primary))]",
  },
  {
    value: "expense",
    label: "Expense Category fit",
    icon: <StackIcon kind="pin" />,
    iconClassName: "bg-[color-mix(in_oklab,var(--success)_60%,var(--card))]",
  },
  {
    value: "ubo",
    label: "UBO Status",
    icon: <StackIcon kind="user" />,
    iconClassName: "bg-[color-mix(in_oklab,var(--info)_78%,var(--card))]",
  },
  {
    value: "compliance",
    label: "Fraud & Compliance",
    icon: <StackIcon kind="building" />,
    iconClassName: "bg-[color-mix(in_oklab,var(--success)_60%,var(--card))]",
  },
]

const wrap = (index: number, count: number) => ((index % count) + count) % count
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))
const spring = {
  type: "spring",
  stiffness: 210,
  damping: 18,
  mass: 1.15,
} as const
const selectCueGap = 50
const wheelStops = [-4, -3, -2, -1, 0, 1, 2, 3, 4]

function StackCard({
  item,
  index,
  position,
  selected,
  depth,
  optionId,
  interactive,
  materialId,
  onSelect,
}: {
  item: GlassStackItem
  index: number
  position: MotionValue<number>
  selected: boolean
  depth: number
  optionId?: string
  interactive: boolean
  materialId: string
  onSelect?: (index: number) => void
}) {
  const distance = useTransform(position, (current) => index - current)
  // The measured silhouette of the reference, interpolated continuously as it rolls.
  const y = useTransform(
    distance,
    wheelStops,
    [-270, -214, -149, -79, 0, 79, 149, 214, 270]
  )
  const scale = useTransform(distance, (offset) => {
    const depth = Math.min(Math.abs(offset), 4)
    // Flatten the peak so a spring crossing the center doesn't kink the scale.
    return 1 - 0.09 * (depth < 1 ? depth * depth * (2 - depth) : depth)
  })
  const rotateX = useTransform(distance, [-3, 0, 3], [16, 0, -16])
  // A flat card can paint its text directly at the final display resolution.
  const perspective = useTransform(rotateX, (tilt) => (tilt === 0 ? 0 : 900))
  const opacity = useTransform(
    distance,
    wheelStops,
    [0, 0.28, 0.7, 0.94, 1, 0.94, 0.7, 0.28, 0]
  )
  const zIndex = useTransform(
    distance,
    (offset) => 1000 - Math.round(Math.abs(offset) * 100)
  )
  const focus = useTransform(distance, (offset) =>
    Math.exp(-3 * offset * offset)
  )

  return (
    <motion.div
      id={optionId}
      role={optionId ? "option" : undefined}
      aria-label={
        optionId
          ? item.value === "compliance"
            ? "Fraud & Compliance building"
            : item.label
          : undefined
      }
      aria-selected={optionId ? selected : undefined}
      aria-hidden={!optionId || undefined}
      onClick={interactive ? () => onSelect?.(index) : undefined}
      style={{
        y,
        scale,
        rotateX,
        transformPerspective: perspective,
        opacity,
        zIndex,
      }}
      className={cn(
        "absolute top-[316px] left-[150px] h-[104px] w-[438px] rounded-[30px] bg-card/20",
        depth === 0
          ? "[backdrop-filter:var(--glass-refraction)_saturate(1.35)]"
          : "backdrop-blur-[12px] backdrop-saturate-[1.35]",
        depth === 3 && "blur-[3px]",
        depth === 2 && "blur-[0.25px]",
        interactive && "cursor-pointer"
      )}
    >
      <motion.div
        style={{ opacity: focus }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_22px_30px_-8px_color-mix(in_oklab,var(--foreground)_22%,transparent),0_6px_10px_-4px_color-mix(in_oklab,var(--foreground)_8%,transparent)] dark:shadow-[0_22px_30px_-8px_rgb(0_0_0_/_0.48),0_6px_10px_-4px_rgb(0_0_0_/_0.28)]"
      />
      {/* The face transmits a blurred backdrop; the raised rim stays crisp above it. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[linear-gradient(175deg,color-mix(in_oklab,var(--card)_65%,transparent)_0%,transparent_32%,color-mix(in_oklab,var(--foreground)_7%,transparent)_52%,color-mix(in_oklab,var(--card)_18%,transparent)_100%)] shadow-[inset_0_2px_3px_color-mix(in_oklab,var(--card)_90%,transparent),inset_0_-3px_5px_color-mix(in_oklab,var(--foreground)_10%,transparent)]" />
      <svg
        aria-hidden="true"
        viewBox="-12 -12 462 128"
        className="pointer-events-none absolute -inset-3 h-[128px] w-[462px] overflow-visible"
      >
        <use
          href={`#${materialId}-shape`}
          className="translate-y-[7px] fill-foreground opacity-[0.055] blur-[7px] dark:fill-black dark:opacity-[0.32]"
        />
        <use href={`#${materialId}-shape`} fill={`url(#${materialId}-glass)`} />
        {depth <= 1 && (
          <use
            href={`#${materialId}-shape`}
            className="fill-foreground"
            filter={`url(#${materialId}-rim)`}
          />
        )}
      </svg>
      <div className="pointer-events-none relative flex size-full items-center gap-5 px-7 text-[32px] leading-none font-normal tracking-[-0.035em] text-foreground">
        <span
          className={cn(
            "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground shadow-[inset_0_1px_1px_color-mix(in_oklab,var(--card)_40%,transparent),inset_0_-1px_2px_color-mix(in_oklab,var(--foreground)_14%,transparent)]",
            item.iconClassName
          )}
        >
          <span className="absolute inset-0 bg-linear-to-br from-card/15 via-transparent to-foreground/10" />
          <span className="relative">{item.icon}</span>
        </span>
        <span className="whitespace-nowrap">{item.label}</span>
      </div>
    </motion.div>
  )
}

export type GlassStackPickerProps = {
  items?: readonly GlassStackItem[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  className?: string
  "aria-label"?: string
}

function Wheel({
  items,
  defaultValue,
  value,
  onValueChange,
  className,
  preview = false,
  "aria-label": label = "Validation checks",
}: GlassStackPickerProps & {
  items: readonly GlassStackItem[]
  preview?: boolean
}) {
  const id = useId()
  const initial = Math.max(
    0,
    items.findIndex(
      (item) => item.value === (value ?? defaultValue ?? "amount")
    )
  )
  const [internalValue, setInternalValue] = useState(items[initial].value)
  const selectedValue = value ?? internalValue
  const position = useMotionValue(initial)
  const [center, setCenter] = useState(initial)
  const centerRef = useRef(initial)
  const lastSelectCue = useRef(-Infinity)
  const rootRef = useRef<HTMLDivElement>(null)
  const stepSizeRef = useRef(79)
  const animation = useRef<AnimationPlaybackControls | null>(null)
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wheelTarget = useRef(initial)
  const dragStart = useRef(initial)
  const dragged = useRef(false)
  const reducedMotion = useReducedMotion()
  const count = items.length

  useMotionValueEvent(position, "change", (current) => {
    const nearest = Math.round(current)
    if (nearest !== centerRef.current) {
      const previous = centerRef.current
      centerRef.current = nearest
      setCenter(nearest)
      const now = performance.now()
      if (!preview && now - lastSelectCue.current >= selectCueGap) {
        lastSelectCue.current = now
        play("select", {
          emphasis: "subtle",
          direction: nearest > previous ? "forward" : "back",
        })
      }
    }
  })

  const move = useCallback(
    (target: number, velocity?: number) => {
      // Retarget the live spring without throwing away its momentum.
      const momentum = velocity ?? position.getVelocity()
      animation.current?.stop()
      if (reducedMotion) position.set(target)
      else
        animation.current = animate(position, target, {
          ...spring,
          velocity: momentum,
        })
    },
    [position, reducedMotion]
  )

  const select = useCallback(
    (target: number, velocity?: number) => {
      if (wheelTimer.current) clearTimeout(wheelTimer.current)
      wheelTimer.current = null
      const next = Math.round(target)
      wheelTarget.current = next
      const nextValue = items[wrap(next, count)].value
      setInternalValue(nextValue)
      if (nextValue !== selectedValue) {
        onValueChange?.(nextValue)
      }
      move(next, velocity)
    },
    [count, items, move, onValueChange, selectedValue]
  )

  // External values take the shortest route around the wheel.
  useEffect(() => {
    if (value === undefined) return
    const index = items.findIndex((item) => item.value === value)
    if (index < 0) return
    const current = position.get()
    const target = index + Math.round((current - index) / count) * count
    wheelTarget.current = target
    move(target)
  }, [value, items, count, position, move])

  useEffect(() => {
    const root = rootRef.current
    if (!root || preview || count < 2) return
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return
      event.preventDefault()
      const pixels =
        event.deltaY *
        (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? 300 : 1)
      if (!wheelTimer.current) wheelTarget.current = Math.round(position.get())
      wheelTarget.current += clamp(pixels, -100, 100) / 100
      move(wheelTarget.current)
      if (wheelTimer.current) clearTimeout(wheelTimer.current)
      wheelTimer.current = setTimeout(() => select(wheelTarget.current), 140)
    }
    root.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      root.removeEventListener("wheel", onWheel)
      if (wheelTimer.current) clearTimeout(wheelTimer.current)
      wheelTimer.current = null
    }
  }, [count, move, position, preview, select])

  useEffect(() => () => animation.current?.stop(), [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const updateStepSize = () => {
      stepSizeRef.current = 79 * (root.clientWidth / 736)
    }
    updateStepSize()
    const observer = new ResizeObserver(updateStepSize)
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const endDrag = (_event: PointerEvent, info: PanInfo) => {
    const velocity = clamp(-info.velocity.y / stepSizeRef.current, -14, 14)
    select(position.get() + clamp(velocity * 0.15, -2, 2), velocity)
  }
  const visibleIndices = Array.from(
    { length: 7 },
    (_, slot) => center + slot - 3
  )
  // Expose each logical option only once, even where the loop repeats visually.
  const accessibleIndices = new Map<number, number>()
  for (const index of [...visibleIndices].sort(
    (a, b) => Math.abs(a - center) - Math.abs(b - center)
  )) {
    const logical = wrap(index, count)
    if (!accessibleIndices.has(logical)) accessibleIndices.set(logical, index)
  }
  const selectedIndex = items.findIndex((item) => item.value === selectedValue)

  return (
    <>
    <motion.div
      ref={rootRef}
      style={
        { "--glass-refraction": `url(#${id}-refraction)` } as CSSProperties
      }
      role={preview ? undefined : "listbox"}
      aria-label={preview ? undefined : label}
      aria-orientation={preview ? undefined : "vertical"}
      aria-activedescendant={
        !preview && accessibleIndices.has(selectedIndex)
          ? `${id}-option-${selectedIndex}`
          : undefined
      }
      aria-describedby={preview ? undefined : `${id}-help`}
      aria-hidden={preview || undefined}
      tabIndex={preview ? undefined : 0}
      onPointerDown={
        preview
          ? undefined
          : (event) => {
              if (event.button !== 0) return
              rootRef.current?.focus({ preventScroll: true })
              if (wheelTimer.current) clearTimeout(wheelTimer.current)
              wheelTimer.current = null
              dragStart.current = position.get()
              dragged.current = false
            }
      }
      onPanStart={
        preview
          ? undefined
          : () => {
              animation.current?.stop()
              dragStart.current = position.get()
              dragged.current = true
            }
      }
      onPan={
        preview
          ? undefined
          : (_event, info) =>
              position.set(dragStart.current - info.offset.y / stepSizeRef.current)
      }
      onPanEnd={preview ? undefined : endDrag}
      onClickCapture={
        preview
          ? undefined
          : (event) => {
              if (dragged.current) {
                event.preventDefault()
                event.stopPropagation()
                dragged.current = false
              }
            }
      }
      onKeyDown={
        preview
          ? undefined
          : (event) => {
              const current = Math.round(wheelTarget.current)
              let target: number
              if (event.key === "ArrowDown" || event.key === "ArrowRight")
                target = current + 1
              else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
                target = current - 1
              else if (event.key === "PageDown") target = current + 3
              else if (event.key === "PageUp") target = current - 3
              else if (event.key === "Home")
                target = current - wrap(current, count)
              else if (event.key === "End")
                target = current - wrap(current, count) + count - 1
              else return
              event.preventDefault()
              select(target)
            }
      }
      className={cn(
        "group/wheel @container relative isolate aspect-square w-full max-w-[736px] touch-none rounded-[32px] outline-none select-none",
        className
      )}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute size-0">
        <defs>
          {/* A static displacement field bends the sampled background, never the text. */}
          <filter
            id={`${id}-refraction`}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.035"
              numOctaves="1"
              seed="7"
              result="refraction"
            />
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="5"
              result="backdrop"
            />
            <feDisplacementMap
              in="backdrop"
              in2="refraction"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <GlassMaterial
            glass={`${id}-glass`}
            rim={`${id}-rim`}
            rimScale={1.35}
          />
          <rect id={`${id}-shape`} width="438" height="104" rx="30" />
        </defs>
      </svg>
      <div role="presentation" className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <div role="presentation" className="absolute top-0 left-0 size-[736px] origin-top-left [transform:scale(calc(100cqw/736px))]">
          {visibleIndices.map((index) => {
            const logical = wrap(index, count)
            const accessible =
              !preview && accessibleIndices.get(logical) === index
            return (
              <StackCard
                key={index}
                item={items[logical]}
                index={index}
                position={position}
                selected={items[logical].value === selectedValue}
                depth={Math.abs(index - center)}
                optionId={accessible ? `${id}-option-${logical}` : undefined}
                interactive={!preview}
                materialId={id}
                onSelect={select}
              />
            )
          })}
        </div>
      </div>
    </motion.div>
    {!preview && (
      <>
        <span id={`${id}-help`} className="sr-only">
          Scroll, drag vertically, or use the up and down arrow keys to choose a
          check. Home selects the first check; End selects the last.
        </span>
        <span className="sr-only" aria-live="polite">
          Selected: {items[selectedIndex]?.label}
          {items[selectedIndex]?.value === "compliance" ? " building" : ""}
        </span>
      </>
    )}
    </>
  )
}

export function GlassStackPicker({
  items = glassStackItems,
  ...props
}: GlassStackPickerProps) {
  if (!items.length) return null
  return <Wheel {...props} items={items} />
}

export function GlassStackPickerPreview() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-muted px-1 pb-6"
    >
      <Wheel
        items={glassStackItems}
        preview
        className="w-[120%] max-w-none shrink-0"
      />
    </div>
  )
}
