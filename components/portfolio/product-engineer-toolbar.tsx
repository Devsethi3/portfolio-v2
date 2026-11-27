"use client"

import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { motion } from "motion/react"

import {
  CONTENT_SPRING,
  SHELL_SPRING,
  type FontName,
} from "./product-engineer-editor-config"
import {
  CONTROL_GROUP_CLASS,
  FormatControls,
  StyleControls,
} from "./product-engineer-toolbar-controls"

type ProductEngineerToolbarProps = {
  reduceMotion: boolean
  font: FontName
  fontSize: string
  color: string
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
  onFontChange: (font: FontName) => void
  onFontSizeChange: (size: string) => void
  onColorChange: (color: string) => void
  onBoldToggle: () => void
  onItalicToggle: () => void
  onUnderlineToggle: () => void
  onStrikeToggle: () => void
  onClose: () => void
}

const contentEntrance = { opacity: 0, y: -6 }
const contentVisible = { opacity: 1, y: 0 }

export function ProductEngineerToolbar({
  reduceMotion,
  font,
  fontSize,
  color,
  bold,
  italic,
  underline,
  strike,
  onFontChange,
  onFontSizeChange,
  onColorChange,
  onBoldToggle,
  onItalicToggle,
  onUnderlineToggle,
  onStrikeToggle,
  onClose,
}: ProductEngineerToolbarProps) {
  const contentTransition = reduceMotion ? { duration: 0 } : CONTENT_SPRING

  return (
    <motion.div
      role="toolbar"
      aria-label="Format product engineer text"
      data-cuelume-emphasis="subtle"
      className="origin-left"
      initial={
        reduceMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: 5,
              filter: "blur(4px)",
              clipPath: "inset(0 100% 0 0 round 999px)",
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        clipPath: "inset(0 0% 0 0% round 999px)",
      }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: 3,
              filter: "blur(2px)",
              clipPath: "inset(0 100% 0 0 round 999px)",
              transition: {
                duration: 0.12,
                ease: [0.16, 1, 0.3, 1],
              },
            }
      }
      transition={reduceMotion ? { duration: 0.12 } : SHELL_SPRING}
    >
      <div className="flex w-max max-w-[calc(100vw-24px)] [scrollbar-width:none] items-center gap-1.5 overflow-x-auto rounded-full bg-muted p-0.5 shadow-md [&::-webkit-scrollbar]:hidden">
        <motion.div
          className={CONTROL_GROUP_CLASS}
          initial={reduceMotion ? false : contentEntrance}
          animate={contentVisible}
          transition={contentTransition}
        >
          <StyleControls
            font={font}
            fontSize={fontSize}
            color={color}
            onFontChange={onFontChange}
            onFontSizeChange={onFontSizeChange}
            onColorChange={onColorChange}
          />
        </motion.div>

        <motion.div
          className={`${CONTROL_GROUP_CLASS} gap-0.5 px-1`}
          initial={reduceMotion ? false : contentEntrance}
          animate={contentVisible}
          transition={contentTransition}
        >
          <FormatControls
            bold={bold}
            italic={italic}
            underline={underline}
            strike={strike}
            onBoldToggle={onBoldToggle}
            onItalicToggle={onItalicToggle}
            onUnderlineToggle={onUnderlineToggle}
            onStrikeToggle={onStrikeToggle}
          />
        </motion.div>

        <button
          type="button"
          data-cuelume-select=""
          aria-label="Close text formatting tools"
          title="Close"
          className={`${CONTROL_GROUP_CLASS} size-9 justify-center p-0 text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none`}
          onClick={onClose}
        >
          <HugeiconsIcon
            icon={Cancel01Icon}
            className="size-[17px]"
            strokeWidth={2}
          />
        </button>
      </div>
    </motion.div>
  )
}
