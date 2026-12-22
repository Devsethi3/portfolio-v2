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
    <div className="mb-5 flex items-center justify-between gap-4 text-xs font-medium leading-5">
      <h2 id={id} className="text-foreground/60 font-medium">
        {label} <span className="mx-1.5">/</span>
        <span>{count}</span>
      </h2>
      <a
        href={href}
        className="text-foreground/60 transition-colors hover:text-foreground focus-visible:text-foreground font-medium"
      >
        {subheading}
      </a>
    </div>
  )
}
