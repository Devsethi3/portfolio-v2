"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { useReducedMotion } from "motion/react"
import { play } from "cuelume"
import { SunMoonMorph } from "@/components/soft-icons/sun-moon-morph"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const reducedMotion = useReducedMotion() === true

  useEffect(() => setMounted(true), [])

  const themeReady = mounted && (resolvedTheme === "light" || resolvedTheme === "dark")
  const isDark = mounted && resolvedTheme === "dark"

  function toggleTheme() {
    if (!themeReady) return
    play("toggle", {
      emphasis: "subtle",
      direction: isDark ? "back" : "forward",
    })
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <button
      type="button"
      aria-label={
        themeReady
          ? `Switch to ${isDark ? "light" : "dark"} theme`
          : "Loading theme"
      }
      aria-pressed={isDark}
      disabled={!themeReady}
      onClick={toggleTheme}
      className="grid size-8 place-items-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
    >
      <SunMoonMorph active={isDark} reducedMotion={reducedMotion} size={22} />
    </button>
  )
}
