import type { ReactNode } from "react"

type LandingPageShellProps = {
  children: ReactNode
}

export function LandingPageShell({ children }: LandingPageShellProps) {
  return <div>{children}</div>
}
