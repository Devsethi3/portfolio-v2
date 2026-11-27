import Link from "next/link"
import { DevWordmark } from "@/components/portfolio/dev-wordmark"
import { ThemeToggle } from "@/components/portfolio/theme-toggle"

export function PortfolioHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-lg items-center justify-between">
      <Link href="/" aria-label="Dev Sethi home" className="">
        <DevWordmark />
      </Link>
      <ThemeToggle />
    </header>
  )
}
