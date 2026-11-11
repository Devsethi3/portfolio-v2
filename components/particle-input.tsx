"use client"

import {
    motion,
    type MotionValue,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from "motion/react"
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

type Letter = { id: number; text: string; animate: boolean }
type Burst = { id: number; text: string; x: number; width: number }

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
const split = (text: string) =>
    Array.from(segmenter.segment(text), (part) => part.segment)

// A continuous spring preserves the reference's vertical stretch and overshoot
// while giving the letter a slightly longer, softer settle.
const arrival = { opacity: 0, y: 9, scaleX: 0.55, scaleY: 1.35 }
const settled = { opacity: 1, y: 0, scaleX: 1, scaleY: 1 }
const sparks = [
    { x: 2, y: -3, dx: 4, dy: -16, size: 1.9, delay: 0, gold: true },
    { x: -1, y: 1, dx: 10, dy: -9, size: 1.5, delay: 0.015, gold: false },
    { x: 3, y: 0, dx: 16, dy: -18, size: 1.3, delay: 0.025, gold: true },
    { x: -2, y: -2, dx: -3, dy: -12, size: 1.1, delay: 0.01, gold: false },
    { x: 1, y: 2, dx: 8, dy: -23, size: 1, delay: 0.035, gold: true },
    { x: 0, y: -1, dx: 14, dy: -5, size: 0.9, delay: 0.02, gold: false },
] as const

function LetterBurst({
    burst,
    onComplete,
}: {
    burst: Burst
    onComplete: () => void
}) {
    // Small deterministic variations keep repeated letters from emitting a stamp.
    const spread = 0.85 + (burst.id % 5) * 0.075
    return (
        <motion.span
            className="pointer-events-none absolute top-0 left-0 h-7 w-8"
            initial={{ x: burst.x, opacity: 1 }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration: 0.6, times: [0, 0.99, 1] }}
            onAnimationComplete={onComplete}
        >
            <motion.span
                className="absolute top-0 left-0 inline-block origin-center text-foreground"
                initial={{ opacity: 0.8, scale: 1 }}
                animate={{ opacity: 0, scale: 0.55, x: 2, y: -2 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                {burst.text}
            </motion.span>
            <svg className="absolute top-0 left-0 h-7 w-8 overflow-visible">
                {sparks.map((spark, index) => (
                    <motion.circle
                        key={index}
                        cx={burst.width / 2 + spark.x}
                        cy={14 + spark.y}
                        r={spark.size}
                        className={spark.gold ? "fill-warning" : "fill-muted-foreground"}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                        animate={{
                            x: spark.dx * spread,
                            y: spark.dy * spread,
                            opacity: [1, 1, 0.65, 0],
                            scale: [1, 0.95, 0.35],
                        }}
                        transition={{
                            duration: 0.5,
                            delay: spark.delay,
                            ease: "easeOut",
                            opacity: {
                                duration: 0.5,
                                delay: spark.delay,
                                times: [0, 0.18, 0.55, 1],
                                ease: "linear",
                            },
                        }}
                    />
                ))}
            </svg>
        </motion.span>
    )
}

function AnimatedLetters({
    text,
    composing = false,
}: {
    text: string
    composing?: boolean
}) {
    const reducedMotion = useReducedMotion()
    const [letters, setLetters] = useState<Letter[]>(() =>
        split(text).map((character, id) => ({
            id,
            text: character,
            animate: false,
        }))
    )
    const nodes = useRef(new Map<number, HTMLSpanElement>())
    const nextId = useRef(letters.length)
    const previous = useRef(text)
    const lettersRef = useRef(letters)
    const [bursts, setBursts] = useState<Burst[]>([])

    useLayoutEffect(() => {
        if (previous.current === text) return
        const old = lettersRef.current
        const characters = split(text)
        let start = 0
        let end = 0
        while (
            start < old.length &&
            start < characters.length &&
            old[start].text === characters[start]
        )
            start++
        while (
            end < old.length - start &&
            end < characters.length - start &&
            old[old.length - 1 - end].text === characters[characters.length - 1 - end]
        )
            end++

        const animate = !reducedMotion && !composing
        const removed = animate
            ? old
                .slice(start, old.length - end)
                .flatMap((letter) => {
                    const node = nodes.current.get(letter.id)
                    return node && letter.text.trim()
                        ? [
                            {
                                id: letter.id,
                                text: letter.text,
                                x: node.offsetLeft,
                                width: node.offsetWidth,
                            },
                        ]
                        : []
                })
                .slice(-24)
            : []
        const next = [
            ...old.slice(0, start),
            ...characters.slice(start, characters.length - end).map((character) => ({
                id: nextId.current++,
                text: character,
                animate,
            })),
            ...(end ? old.slice(-end) : []),
        ]
        previous.current = text
        lettersRef.current = next
        setLetters(next)
        if (removed.length)
            setBursts((current) => [...current, ...removed].slice(-48))
    }, [text, reducedMotion, composing])

    return (
        <span
            className="relative inline-block h-7 whitespace-pre"
            aria-hidden="true"
        >
            {letters.map((letter) => (
                <motion.span
                    key={letter.id}
                    ref={(node) => {
                        if (node) nodes.current.set(letter.id, node)
                        else nodes.current.delete(letter.id)
                    }}
                    className="relative inline-block origin-center"
                    initial={letter.animate && !reducedMotion ? arrival : false}
                    animate={settled}
                    transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 16,
                        mass: 0.8,
                        opacity: { duration: 0.15, ease: "easeOut" },
                    }}
                >
                    {letter.text}
                </motion.span>
            ))}
            {!reducedMotion &&
                bursts.map((burst) => (
                    <LetterBurst
                        key={burst.id}
                        burst={burst}
                        onComplete={() =>
                            setBursts((current) =>
                                current.filter((item) => item.id !== burst.id)
                            )
                        }
                    />
                ))}
        </span>
    )
}

const surfaceClass =
    "relative h-14 w-[360px] max-w-full rounded-[10px] border border-foreground/20 bg-card font-sans text-[24px] leading-7 font-normal text-foreground shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--foreground)_7%,transparent),0_0_0_0.5px_color-mix(in_oklab,var(--foreground)_8%,transparent)] [font-kerning:none] [font-variant-ligatures:none]"

function SmoothCaret({
    text,
    position,
    visible,
}: {
    text: string
    position: number
    visible: boolean
}) {
    const measureRef = useRef<HTMLSpanElement>(null)
    const wasVisible = useRef(false)
    const x = useSpring(0, { stiffness: 560, damping: 32, mass: 0.7 })

    useLayoutEffect(() => {
        const measure = measureRef.current
        if (!measure) return
        const width = measure.getBoundingClientRect().width
        // Focus and selection changes must not sweep in from an old hidden position.
        if (!visible || !wasVisible.current) x.jump(width)
        else x.set(width)
        wasVisible.current = visible
    }, [text, position, visible, x])

    useEffect(() => {
        const measure = measureRef.current
        if (!measure) return
        const observer = new ResizeObserver(() =>
            x.set(measure.getBoundingClientRect().width)
        )
        observer.observe(measure)
        return () => observer.disconnect()
    }, [x])

    return (
        <>
            <span
                ref={measureRef}
                aria-hidden="true"
                className="invisible absolute top-0 left-0 whitespace-pre"
            >
                {text.slice(0, position)}
            </span>
            {visible && (
                <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-px left-0 h-[26px] w-[1.5px]"
                    style={{ x }}
                >
                    <motion.span
                        key={`${position}:${text}`}
                        className="block size-full origin-center rounded-full bg-foreground"
                        initial={{ opacity: 1, scaleX: 1, scaleY: 1 }}
                        animate={{
                            opacity: [1, 1, 0, 0, 1],
                            scaleX: [1, 1.6, 1],
                            scaleY: [1, 0.92, 1],
                        }}
                        transition={{
                            scaleX: { duration: 0.24, ease: "easeInOut" },
                            scaleY: { duration: 0.24, ease: "easeInOut" },
                            opacity: {
                                duration: 1.1,
                                delay: 0.5,
                                repeat: Infinity,
                                times: [0, 0.42, 0.5, 0.92, 1],
                                ease: "easeInOut",
                            },
                        }}
                    />
                </motion.span>
            )}
        </>
    )
}

export type ParticleInputProps = Omit<
    ComponentPropsWithRef<"input">,
    "type" | "value" | "defaultValue"
> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    renderCaret?: (state: {
        text: string
        position: number
        focused: boolean
        collapsed: boolean
        composing: boolean
        scrollX: MotionValue<number>
    }) => ReactNode
}

/** Native text editing with a decorative, pointer-transparent animation layer. */
export function ParticleInput({
    value,
    defaultValue = "",
    onValueChange,
    renderCaret,
    className,
    ref,
    onChange,
    onScroll,
    onCompositionStart,
    onCompositionEnd,
    onBlur,
    onFocus,
    onSelect,
    ...props
}: ParticleInputProps) {
    const [internalValue, setInternalValue] = useState(defaultValue)
    const [composing, setComposing] = useState(false)
    const [selection, setSelection] = useState({
        start: 0,
        collapsed: true,
        focused: false,
    })
    const reducedMotion = useReducedMotion()
    const inputRef = useRef<HTMLInputElement | null>(null)
    const scrollX = useMotionValue(0)
    const text = value ?? internalValue

    const syncSelection = useCallback(() => {
        const input = inputRef.current
        if (!input) return
        const next = {
            start: input.selectionStart ?? 0,
            collapsed: input.selectionStart === input.selectionEnd,
            focused: document.activeElement === input,
        }
        setSelection((current) =>
            current.start === next.start &&
                current.collapsed === next.collapsed &&
                current.focused === next.focused
                ? current
                : next
        )
    }, [])

    useLayoutEffect(() => {
        syncSelection()
        const frame = requestAnimationFrame(() =>
            scrollX.set(-(inputRef.current?.scrollLeft ?? 0))
        )
        return () => cancelAnimationFrame(frame)
    }, [text, scrollX, syncSelection])

    useEffect(() => {
        const input = inputRef.current
        const form = input?.form
        if (!form || value !== undefined) return
        let frame = 0
        const reset = () => {
            frame = requestAnimationFrame(() => setInternalValue(input.value))
        }
        form.addEventListener("reset", reset)
        return () => {
            cancelAnimationFrame(frame)
            form.removeEventListener("reset", reset)
        }
    }, [value])

    return (
        <div
            className={cn(
                surfaceClass,
                "transition-shadow duration-200 focus-within:border-ring/60 has-[:disabled]:opacity-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/15",
                className
            )}
        >
            <div
                aria-hidden="true"
                className={cn(
                    "pointer-events-none absolute inset-y-0 right-[14px] left-4 overflow-hidden",
                    composing && "invisible"
                )}
            >
                <motion.div
                    className="absolute top-[var(--particle-inset-y,13px)] left-0"
                    style={{ x: scrollX }}
                >
                    <AnimatedLetters text={text} composing={composing} />
                    {renderCaret ? (
                        renderCaret({
                            text,
                            position: selection.start,
                            focused: selection.focused,
                            collapsed: selection.collapsed,
                            composing,
                            scrollX,
                        })
                    ) : (
                        <SmoothCaret
                            text={text}
                            position={selection.start}
                            visible={
                                selection.focused &&
                                selection.collapsed &&
                                !composing &&
                                !reducedMotion
                            }
                        />
                    )}
                </motion.div>
            </div>
            <input
                {...props}
                ref={(node) => {
                    inputRef.current = node
                    if (typeof ref === "function") return ref(node)
                    if (ref) ref.current = node
                }}
                type="text"
                value={value}
                defaultValue={value === undefined ? defaultValue : undefined}
                className={cn(
                    "relative z-10 size-full min-w-0 rounded-[inherit] border-0 bg-transparent px-4 py-[13px] font-[inherit] text-transparent caret-transparent outline-none selection:bg-primary/15 selection:text-transparent placeholder:text-muted-foreground/60 disabled:cursor-not-allowed",
                    reducedMotion && "caret-foreground",
                    composing &&
                    "text-foreground caret-foreground selection:text-foreground"
                )}
                onChange={(event) => {
                    syncSelection()
                    if (value === undefined) setInternalValue(event.target.value)
                    onValueChange?.(event.target.value)
                    onChange?.(event)
                }}
                onScroll={(event) => {
                    scrollX.set(-event.currentTarget.scrollLeft)
                    onScroll?.(event)
                }}
                onCompositionStart={(event) => {
                    setComposing(true)
                    onCompositionStart?.(event)
                }}
                onCompositionEnd={(event) => {
                    setComposing(false)
                    onCompositionEnd?.(event)
                }}
                onBlur={(event) => {
                    syncSelection()
                    scrollX.set(-event.currentTarget.scrollLeft)
                    onBlur?.(event)
                }}
                onFocus={(event) => {
                    syncSelection()
                    onFocus?.(event)
                }}
                onSelect={(event) => {
                    syncSelection()
                    onSelect?.(event)
                }}
            />
        </div>
    )
}

// Original key events, indexed by frame, including the pauses and correction.
const referenceEdits: readonly (readonly [number, string])[] = [
    [0, "t"],
    [14, "th"],
    [24, "thi"],
    [36, "this"],
    [43, "this "],
    [56, "this i"],
    [60, "this is"],
    [65, "this is "],
    [69, "this is s"],
    [72, "this is so"],
    [78, "this is so "],
    [84, "this is so c"],
    [87, "this is so co"],
    [92, "this is so coo"],
    [98, "this is so cool"],
    [112, "this is so cool "],
    [121, "this is so cool r"],
    [125, "this is so cool ri"],
    [126, "this is so cool rig"],
    [129, "this is so cool righ"],
    [133, "this is so cool right"],
    [144, "this is so cool righ"],
    [160, "this is so cool rig"],
    [177, "this is so cool ri"],
    [186, "this is so cool r"],
    [194, "this is so cool "],
    [201, "this is so cool"],
    [209, "this is so coo"],
    [229, "this is so co"],
    [250, "this is so c"],
    [265, "this is so "],
    [294, "this is so c"],
    [297, "this is so co"],
    [300, "this is so coo"],
    [321, "this is so cool"],
    [345, "this is so cooll"],
    [378, "this is so cooll "],
    [398, "this is so cooll t"],
    [405, "this is so cooll th"],
    [414, "this is so cooll thi"],
    [430, "this is so cooll this"],
]

function useReferencePlayback(play: boolean, onComplete?: () => void) {
    const [text, setText] = useState("t")
    const reducedMotion = useReducedMotion()
    const reset = useCallback(() => setText("t"), [])

    useEffect(() => {
        if (!play || reducedMotion) return
        const timers = referenceEdits.map(([frame, value]) =>
            window.setTimeout(() => setText(value), (frame * 1000) / 30)
        )
        if (onComplete) timers.push(window.setTimeout(onComplete, 16067))
        return () => timers.forEach(window.clearTimeout)
    }, [play, reducedMotion, onComplete])

    return { text: reducedMotion ? "this is so cool" : text, reset }
}

export function ParticleInputDemo() {
    const [playing, setPlaying] = useState(false)
    const [replayKey, setReplayKey] = useState(0)
    const [value, setValue] = useState("")
    const inputRef = useRef<HTMLInputElement>(null)
    const finishReplay = useCallback(() => {
        setValue(referenceEdits[referenceEdits.length - 1][1])
        setPlaying(false)
    }, [])
    const { text: reference, reset } = useReferencePlayback(playing, finishReplay)
    const reducedMotion = useReducedMotion()

    useLayoutEffect(() => {
        if (replayKey) inputRef.current?.focus()
    }, [replayKey])

    const stop = () => {
        if (playing) setValue(reference)
        setPlaying(false)
    }

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-6">
            <ParticleInput
                key={replayKey}
                ref={inputRef}
                aria-label="Bouncy particle input"
                aria-describedby="particle-input-hint"
                placeholder="Type something"
                value={playing ? reference : value}
                onValueChange={(next) => {
                    setPlaying(false)
                    setValue(next)
                }}
                onPointerDown={stop}
                onKeyDown={stop}
                autoComplete="off"
                spellCheck={false}
            />
            <div className="flex flex-col items-center gap-3 text-center">
                {/* <p id="particle-input-hint" className="text-xs text-muted-foreground">
          Type to bounce. Backspace to scatter.
        </p>
        {!reducedMotion && (
          <button
            type="button"
            className="rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onClick={() => {
              if (playing) stop()
              else {
                reset()
                setReplayKey((current) => current + 1)
                setPlaying(true)
              }
            }}
          >
            {playing ? "Stop replay" : "Replay reference"}
          </button>
        )} */}
            </div>
        </div>
    )
}

export function ParticleInputPreview() {
    const root = useRef<HTMLDivElement>(null)
    const [visible, setVisible] = useState(false)
    const { text } = useReferencePlayback(visible)

    useEffect(() => {
        const element = root.current
        if (!element) return
        const observer = new IntersectionObserver(
            ([entry]) => setVisible(entry.isIntersecting),
            { threshold: 0.3 }
        )
        observer.observe(element)
        return () => observer.disconnect()
    }, [])

    return (
        <div
            ref={root}
            className="pointer-events-none absolute inset-0 grid place-items-center bg-muted px-5 pb-5"
            aria-hidden="true"
        >
            <div className={cn(surfaceClass, "w-full max-w-[360px] overflow-hidden")}>
                <div className="absolute top-[13px] left-4 flex items-center">
                    <AnimatedLetters text={text} />
                    <span className="h-[26px] w-[1.5px] shrink-0 bg-foreground motion-safe:animate-[pulse_1s_steps(2)_infinite]" />
                </div>
            </div>
        </div>
    )
}
