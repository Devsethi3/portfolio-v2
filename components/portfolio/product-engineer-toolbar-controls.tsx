"use client"

import {
  ArrowDown01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { cn } from "cn"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import {
  FONT_FAMILIES,
  FONT_SIZES,
  TEXT_COLORS,
  type FontName,
} from "./product-engineer-editor-config"

export const CONTROL_GROUP_CLASS =
  "flex h-9 shrink-0 items-center rounded-full border border-border bg-background/90 p-0.5 backdrop-blur-xl"

const SELECTOR_TRIGGER_CLASS =
  "inline-flex h-[30px] cursor-pointer items-center justify-between gap-[7px] rounded-full bg-transparent pr-2 pl-2.5 text-[11px] font-[550] tracking-[-0.01em] text-foreground outline-none transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"

const POPOVER_CLASS =
  "z-[100] gap-[7px] rounded-[13px] bg-popover/95 p-[7px] text-popover-foreground backdrop-blur-[18px]"

const OPTION_CLASS =
  "min-h-7 rounded-[7px] text-[11px] text-popover-foreground transition-colors duration-120 hover:bg-muted hover:text-foreground motion-reduce:transition-none"

const POPOVER_LABEL_CLASS =
  "px-1 pt-px text-[9px] leading-none font-semibold tracking-[0.08em] text-muted-foreground uppercase"

const SWATCH_GRADIENT_CLASS =
  "bg-linear-to-br from-white/45 via-transparent to-black/20"

function Divider() {
  return <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
}

export function StyleControls({
  font,
  fontSize,
  color,
  onFontChange,
  onFontSizeChange,
  onColorChange,
}: {
  font: FontName
  fontSize: string
  color: string
  onFontChange: (font: FontName) => void
  onFontSizeChange: (size: string) => void
  onColorChange: (color: string) => void
}) {
  const [fontOpen, setFontOpen] = useState(false)
  const [sizeOpen, setSizeOpen] = useState(false)
  const [colorOpen, setColorOpen] = useState(false)

  return (
    <>
      <Popover open={fontOpen} onOpenChange={setFontOpen}>
        <PopoverTrigger
          aria-label="Font family"
          data-cuelume-select=""
          className={cn(
            SELECTOR_TRIGGER_CLASS,
            "w-[110px] justify-center px-2"
          )}
        >
          <span style={{ fontFamily: FONT_FAMILIES[font] }}>{font}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className="size-2.5 shrink-0 text-muted-foreground"
            strokeWidth={2}
          />
        </PopoverTrigger>
        <PopoverContent
          data-cuelume-emphasis="subtle"
          side="top"
          sideOffset={9}
          align="start"
          className={cn(POPOVER_CLASS, "w-[138px] rounded-lg")}
        >
          {/* <span className={POPOVER_LABEL_CLASS}>Font</span> */}
          <div className="grid gap-0.5">
            {(Object.keys(FONT_FAMILIES) as FontName[]).map((fontName) => (
              <button
                key={fontName}
                type="button"
                data-cuelume-select=""
                aria-pressed={font === fontName}
                className={cn(
                  OPTION_CLASS,
                  "px-2 text-left",
                  font === fontName && "bg-accent text-accent-foreground"
                )}
                style={{ fontFamily: FONT_FAMILIES[fontName] }}
                onClick={() => {
                  onFontChange(fontName)
                  setFontOpen(false)
                }}
              >
                {fontName}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Divider />

      <Popover open={sizeOpen} onOpenChange={setSizeOpen}>
        <PopoverTrigger
          aria-label="Font size"
          data-cuelume-select=""
          className={cn(SELECTOR_TRIGGER_CLASS, "w-14")}
        >
          <span>{fontSize}px</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className="size-2.5 shrink-0 text-muted-foreground"
            strokeWidth={2}
          />
        </PopoverTrigger>
        <PopoverContent
          data-cuelume-emphasis="subtle"
          side="top"
          sideOffset={9}
          className={cn(POPOVER_CLASS, "w-[154px]")}
        >
          {/* <span className={POPOVER_LABEL_CLASS}>Size</span> */}
          <div className="grid grid-cols-5 gap-[2px]">
            {FONT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                data-cuelume-select=""
                aria-label={`${size} pixels`}
                aria-pressed={fontSize === String(size)}
                className={cn(
                  OPTION_CLASS,
                  "grid place-items-center text-center",
                  fontSize === String(size) &&
                    "bg-accent text-accent-foreground"
                )}
                onClick={() => {
                  onFontSizeChange(String(size))
                  setSizeOpen(false)
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Divider />

      <Popover open={colorOpen} onOpenChange={setColorOpen}>
        <PopoverTrigger
          aria-label="Text color"
          data-cuelume-select=""
          className="inline-flex size-[30px] cursor-pointer items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span
            className={cn("size-[14px] rounded-full", SWATCH_GRADIENT_CLASS)}
            style={{ backgroundColor: color }}
          />
        </PopoverTrigger>
        <PopoverContent
          data-cuelume-emphasis="subtle"
          side="top"
          sideOffset={9}
          align="end"
          className={cn(POPOVER_CLASS, "w-[90px]")}
        >
          {/* <span className={POPOVER_LABEL_CLASS}>Text color</span> */}
          <div className="grid grid-cols-3 justify-items-center gap-1">
            {TEXT_COLORS.map((swatch) => (
              <button
                key={swatch.value}
                type="button"
                data-cuelume-select=""
                aria-label={swatch.name}
                aria-pressed={color === swatch.value}
                className={cn(
                  "relative size-[18px] rounded-full border-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  SWATCH_GRADIENT_CLASS
                )}
                style={{ backgroundColor: swatch.value }}
                onClick={() => {
                  onColorChange(swatch.value)
                  setColorOpen(false)
                }}
              >
                {color === swatch.value ? (
                  <span className="absolute top-1/2 left-1/2 h-2 w-1.25 -translate-x-1/2 -translate-y-[60%] rotate-45 border-r-2 border-b-2 border-background drop-shadow-sm" />
                ) : null}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}

function FormatButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean
  label: string
  icon: typeof TextBoldIcon
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-cuelume-select=""
      aria-label={label}
      aria-pressed={active}
      title={label}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        active && "bg-muted text-foreground"
      )}
    >
      <HugeiconsIcon icon={icon} className="size-3.5" strokeWidth={1.85} />
    </button>
  )
}

export function FormatControls({
  bold,
  italic,
  underline,
  strike,
  onBoldToggle,
  onItalicToggle,
  onUnderlineToggle,
  onStrikeToggle,
}: {
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
  onBoldToggle: () => void
  onItalicToggle: () => void
  onUnderlineToggle: () => void
  onStrikeToggle: () => void
}) {
  return (
    <>
      <FormatButton
        active={bold}
        label="Bold"
        icon={TextBoldIcon}
        onClick={onBoldToggle}
      />
      <FormatButton
        active={italic}
        label="Italic"
        icon={TextItalicIcon}
        onClick={onItalicToggle}
      />
      <FormatButton
        active={underline}
        label="Underline"
        icon={TextUnderlineIcon}
        onClick={onUnderlineToggle}
      />
      <FormatButton
        active={strike}
        label="Strikethrough"
        icon={TextStrikethroughIcon}
        onClick={onStrikeToggle}
      />
    </>
  )
}
