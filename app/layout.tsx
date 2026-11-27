import localFont from "next/font/local"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const geist = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist",
})

const fontMono = localFont({
  src: "./fonts/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-mono",
})

const caveat = localFont({
  src: "./fonts/caveat.woff2",
  weight: "700",
  variable: "--font-caveat",
})

const fraunces = localFont({
  src: "./fonts/fraunces.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  preload: false,
})

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
  preload: false,
})

export const metadata: Metadata = {
  title: {
    default: "Dev Sethi — Product engineer",
    template: "%s — Dev Sethi",
  },
  description:
    "The work, experiments, and notes of Dev Sethi, a product engineer and full-stack developer in Delhi.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        caveat.variable,
        fraunces.variable,
        spaceGrotesk.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
