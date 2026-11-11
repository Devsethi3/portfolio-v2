"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
} from "react"
import { createPortal } from "react-dom"
import { cn } from "cn"

import {
  FONT_FAMILIES,
  type FocusGeometry,
  type FontName,
} from "./product-engineer-editor-config"
import { ProductEngineerToolbar } from "./product-engineer-toolbar"

const emptySubscribe = () => () => {}

const selectionHandleClass =
  "absolute size-2 border border-blue-500 bg-background"

export function ProductEngineerEditor() {
  const phraseRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = Boolean(useReducedMotion())
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const [active, setActive] = useState(false)
  const [geometry, setGeometry] = useState<FocusGeometry>({
    x: 0,
    y: 0,
    toolbarLeft: 12,
    toolbarTop: 16,
  })
  const [font, setFont] = useState<FontName>("Caveat")
  const [fontSize, setFontSize] = useState("18")
  const [color, setColor] = useState("var(--text-editor-slate)")
  const [bold, setBold] = useState(true)
  const [italic, setItalic] = useState(false)
  const [underline, setUnderline] = useState(false)
  const [strike, setStrike] = useState(false)

  const readGeometry = useCallback((phrase: HTMLSpanElement) => {
    const rect = phrase.getBoundingClientRect()

    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      toolbarLeft: Math.max(12, rect.left - 30),
      toolbarTop: Math.max(12, rect.top - 54),
    }
  }, [])

  const updateGeometry = useCallback(() => {
    const phrase = phraseRef.current
    if (phrase) setGeometry(readGeometry(phrase))
  }, [readGeometry])

  const selectWholePhrase = useCallback(() => {
    const phrase = phraseRef.current
    const selection = window.getSelection()
    if (!phrase || !selection) return

    const range = document.createRange()
    range.selectNodeContents(phrase)
    selection.removeAllRanges()
    selection.addRange(range)
    setGeometry(readGeometry(phrase))
    setActive(true)
  }, [readGeometry])

  const handleMouseDown = useCallback(
    (event: MouseEvent<HTMLSpanElement>) => {
      if (event.detail < 2) return
      event.preventDefault()
      selectWholePhrase()
    },
    [selectWholePhrase]
  )

  const handlePointerUp = useCallback(() => {
    const phrase = phraseRef.current
    const selection = window.getSelection()
    if (!phrase || !selection || selection.isCollapsed || !selection.rangeCount)
      return

    if (selection.getRangeAt(0).intersectsNode(phrase)) selectWholePhrase()
  }, [selectWholePhrase])

  const closeEditor = useCallback(() => {
    setActive(false)
    window.getSelection()?.removeAllRanges()
  }, [])

  useEffect(() => {
    if (!active) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeEditor()
    }

    window.addEventListener("resize", updateGeometry)
    window.addEventListener("scroll", updateGeometry, { passive: true })
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("resize", updateGeometry)
      window.removeEventListener("scroll", updateGeometry)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [active, closeEditor, updateGeometry])

  const textDecoration = [underline && "underline", strike && "line-through"]
    .filter(Boolean)
    .join(" ")

  const textStyle: CSSProperties = {
    color,
    fontFamily: FONT_FAMILIES[font],
    fontSize: `${fontSize}px`,
    fontStyle: italic ? "italic" : "normal",
    fontWeight: bold ? 700 : 400,
    textDecorationLine: textDecoration || "none",
  }

  const focusStyle = {
    "--focus-x": `${geometry.x}px`,
    "--focus-y": `${geometry.y}px`,
  } as CSSProperties

  const overlay = mounted
    ? createPortal(
        <AnimatePresence>
          {active ? (
            <>
              <motion.button
                type="button"
                aria-label="Close text formatting tools"
                className="fixed inset-0 z-40 cursor-default"
                onClick={closeEditor}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.14 }}
              />

              <motion.div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-40 transform-gpu bg-background/10 [mask-image:radial-gradient(ellipse_340px_170px_at_var(--focus-x)_var(--focus-y),transparent_0%,transparent_24%,color-mix(in_oklch,var(--foreground)_28%,transparent)_46%,color-mix(in_oklch,var(--foreground)_72%,transparent)_72%,var(--foreground)_100%)] backdrop-blur-[8px] will-change-[opacity] [contain:strict] [-webkit-mask-image:radial-gradient(ellipse_340px_170px_at_var(--focus-x)_var(--focus-y),transparent_0%,transparent_24%,color-mix(in_oklch,var(--foreground)_28%,transparent)_46%,color-mix(in_oklch,var(--foreground)_72%,transparent)_72%,var(--foreground)_100%)]"
                style={focusStyle}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.22,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />

              <div
                className="fixed z-[80]"
                style={{
                  left: geometry.toolbarLeft,
                  top: geometry.toolbarTop,
                }}
              >
                <ProductEngineerToolbar
                  reduceMotion={reduceMotion}
                  font={font}
                  fontSize={fontSize}
                  color={color}
                  bold={bold}
                  italic={italic}
                  underline={underline}
                  strike={strike}
                  onFontChange={setFont}
                  onFontSizeChange={setFontSize}
                  onColorChange={setColor}
                  onBoldToggle={() => setBold((value) => !value)}
                  onItalicToggle={() => setItalic((value) => !value)}
                  onUnderlineToggle={() => setUnderline((value) => !value)}
                  onStrikeToggle={() => setStrike((value) => !value)}
                  onClose={closeEditor}
                />
              </div>
            </>
          ) : null}
        </AnimatePresence>,
        document.body
      )
    : null

  return (
    <>
      <span
        onMouseDown={handleMouseDown}
        onDoubleClick={(event) => {
          event.preventDefault()
          selectWholePhrase()
        }}
        onPointerUp={handlePointerUp}
        className={cn(
          "relative inline-flex cursor-text border border-blue-500 bg-background px-2 pt-0.5 pb-1 font-[family-name:var(--font-caveat)] text-[1.15em] leading-none text-[#4f7189] select-all [text-shadow:0_1px_2px_rgb(45_78_102_/_0.3)]",
          active && "z-[70]"
        )}
      >
        <span className={cn(selectionHandleClass, "-top-1.5 -left-1.5")} />
        <span className={cn(selectionHandleClass, "-top-1.5 -right-1.5")} />
        <span className={cn(selectionHandleClass, "-bottom-1.5 -left-1.5")} />
        <span className={cn(selectionHandleClass, "-right-1.5 -bottom-1.5")} />
        <span
          ref={phraseRef}
          style={textStyle}
          className={cn(
            "-mx-1 -mb-0.5 inline-block rounded-[3px] px-1 pb-0.5 selection:bg-transparent selection:text-inherit selection:[text-shadow:inherit]",
            active &&
              "bg-sky-200/90 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.45),inset_0_-1px_0_rgb(56_189_248_/_0.22)] [text-shadow:0_1px_1px_color-mix(in_srgb,currentColor_42%,transparent),0_0_0.4px_currentColor]"
          )}
        >
          product engineer
        </span>
      </span>
      {overlay}
    </>
  )
}
