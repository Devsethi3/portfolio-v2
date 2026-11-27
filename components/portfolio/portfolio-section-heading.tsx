type PortfolioSectionHeadingProps = {
  id: string
  label: string
  count: number
  href: string
  subheading: string
}

export function PortfolioSectionHeading({
  id,
  label,
  count,
  href,
  subheading,
}: PortfolioSectionHeadingProps) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 text-xs leading-5">
      <h2 id={id} className="font-medium text-foreground/50">
        {label} <span className="mx-1.5">/</span>
        <span>{count}</span>
      </h2>
      <a
        href={href}
        className="text-foreground/50 transition-colors hover:text-foreground focus-visible:text-foreground"
      >
        {subheading}
      </a>
    </div>
  )
}
