export const SHELL_SPRING = {
  type: "spring",
  duration: 0.42,
  bounce: 0.14,
} as const

export const CONTENT_SPRING = {
  type: "spring",
  duration: 0.34,
  bounce: 0.18,
} as const

export const FONT_FAMILIES = {
  Caveat: "var(--font-caveat)",
  Fraunces: "var(--font-fraunces)",
  "Space Grotesk": "var(--font-space-grotesk)",
  Geist: "var(--font-geist)",
  "Geist Mono": "var(--font-mono)",
} as const

export type FontName = keyof typeof FONT_FAMILIES

export const FONT_SIZES = [16, 18, 20, 22, 24] as const

export const TEXT_COLORS = [
  { name: "Slate blue", value: "var(--text-editor-slate)" },
  { name: "Blue", value: "var(--text-editor-blue)" },
  { name: "Violet", value: "var(--text-editor-violet)" },
  { name: "Pink", value: "var(--text-editor-pink)" },
  { name: "Red", value: "var(--text-editor-red)" },
  { name: "Ink", value: "var(--text-editor-ink)" },
] as const

export type FocusGeometry = {
  x: number
  y: number
  toolbarLeft: number
  toolbarTop: number
}
