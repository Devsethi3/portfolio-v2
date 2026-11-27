"use client"

import {
  motion,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "motion/react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import {
  ParticleInput,
  type ParticleInputProps,
} from "@/components/particle-input"
import { cn } from "@/lib/utils"
import styles from "./depth-search-input.module.css"

// Both shapes use the same commands, so the lens, handle, and caret interpolate
// as one continuous stroke instead of cross-fading two icons.
const searchPath =
  "M 26.5 26.5 C 24.5 28.5 21.8 30 18.5 30 C 12.1 30 7 24.9 7 18.5 C 7 12.1 12.1 7 18.5 7 C 24.9 7 30 12.1 30 18.5 C 30 21.8 28.5 24.5 26.5 26.5 L 37 37"
const caretPath =
  "M 23 7 C 23 10 23 13 23 16 C 23 19 23 22 23 25 C 23 28 23 31 23 34 C 23 37 23 39 23 41 C 23 41 23 41 23 41 L 23 41"
// The idle text inset is 20px farther right than the insertion point.
const idleCaretOffset = -20

type MorphCaretProps = {
  text: string
  position: number
  focused: boolean
  collapsed: boolean
  composing: boolean
  active: boolean
  scrollX: MotionValue<number>
}

function MorphCaret({
  text,
  position,
  focused,
  collapsed,
  composing,
  active,
  scrollX,
}: MorphCaretProps) {
  const measureRef = useRef<HTMLSpanElement>(null)
  const x = useSpring(idleCaretOffset, {
    stiffness: 560,
    damping: 32,
    mass: 0.7,
  })
  const reducedMotion = useReducedMotion()
  const visible = !composing && (!active || (focused && collapsed))

  useLayoutEffect(() => {
    const width = measureRef.current?.getBoundingClientRect().width ?? 0
    const target = active ? width : idleCaretOffset - scrollX.get()
    if (reducedMotion) x.jump(target)
    else x.set(target)
  }, [active, position, reducedMotion, scrollX, text, x])

  useEffect(() => {
    if (active) return
    return scrollX.on("change", (scroll) => {
      const target = idleCaretOffset - scroll
      if (reducedMotion) x.jump(target)
      else x.set(target)
    })
  }, [active, reducedMotion, scrollX, x])

  useEffect(() => {
    const measure = measureRef.current
    if (!measure || !active) return
    const observer = new ResizeObserver(() => {
      const target = measure.getBoundingClientRect().width
      if (reducedMotion) x.jump(target)
      else x.set(target)
    })
    observer.observe(measure)
    return () => observer.disconnect()
  }, [active, reducedMotion, x])

  return (
    <>
      <span ref={measureRef} aria-hidden="true" className={styles.measure}>
        {text.slice(0, position)}
      </span>
      <motion.svg
        aria-hidden="true"
        className={cn(
          styles.morph,
          visible && active && styles.blink,
          !visible && styles.hidden
        )}
        viewBox="0 0 48 48"
        fill="none"
        style={{ x }}
      >
        <motion.path
          d={searchPath}
          animate={{ d: active ? caretPath : searchPath }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 210, damping: 16, mass: 0.7 }
          }
          stroke="currentColor"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    </>
  )
}

export function DepthSearchInput({
  className,
  placeholder = "Search in files",
  "aria-label": ariaLabel = "Search files",
  value,
  defaultValue,
  onValueChange,
  onFocus,
  onBlur,
  onClick,
  ref,
  ...props
}: ParticleInputProps) {
  const [interaction, setInteraction] = useState({
    active: false,
    seenValue: value ?? defaultValue ?? "",
  })
  const caret =
    interaction.active && !(value === "" && interaction.seenValue !== "")
  const inputRef = useRef<HTMLInputElement | null>(null)

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  useEffect(() => {
    const form = inputRef.current?.form
    if (!form || value !== undefined) return
    const handleReset = () =>
      setInteraction({ active: false, seenValue: defaultValue ?? "" })
    form.addEventListener("reset", handleReset)
    return () => form.removeEventListener("reset", handleReset)
  }, [defaultValue, value])

  return (
    <div className={cn(styles.field, className)} data-caret={caret}>
      <ParticleInput
        {...props}
        ref={setInputRef}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          setInteraction({ active: next.length > 0, seenValue: next })
          onValueChange?.(next)
        }}
        onFocus={(event) => {
          setInteraction({ active: true, seenValue: event.currentTarget.value })
          onFocus?.(event)
        }}
        onClick={(event) => {
          setInteraction({ active: true, seenValue: event.currentTarget.value })
          onClick?.(event)
        }}
        onBlur={(event) => {
          setInteraction({
            active: false,
            seenValue: event.currentTarget.value,
          })
          onBlur?.(event)
        }}
        role="searchbox"
        data-cuelume-type=""
        aria-label={ariaLabel}
        placeholder={placeholder}
        renderCaret={(state) => <MorphCaret {...state} active={caret} />}
        className={cn(styles.input, "rounded-xl")}
      />
    </div>
  )
}

export function DepthSearchInputLab() {
  return (
    <div className={styles.stage}>
      <DepthSearchInput autoComplete="off" spellCheck={false} />
    </div>
  )
}
