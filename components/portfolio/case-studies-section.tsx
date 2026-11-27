import Link from "next/link"
import { PortfolioSectionHeading } from "./portfolio-section-heading"

const fragments = [
  {
    href: "/fragments/self-hosting-nextjs-on-a-vps",
    title: "Self-Hosting Next.js on a VPS",
    topic: "· Infrastructure",
    year: "2026",
  },
  {
    href: "/fragments/creating-product-launch-videos-with-remotion",
    title: "Creating Product Launch Videos with Remotion",
    topic: "· Product",
    year: "2026",
  },
  {
    href: "/fragments/testing-expo-apps-with-maestro",
    title: "Testing Expo apps with Maestro",
    topic: "· Testing",
    year: "2026",
  },
]

export function CaseStudiesSection() {
  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-heading"
      className="geist-portfolio-type text-sm leading-5 font-normal tracking-normal text-foreground/58"
    >
      <PortfolioSectionHeading
        id="case-studies-heading"
        label="fragments"
        count={fragments.length}
        href="#case-studies"
        subheading="articles & notes"
      />
      <ul className="divide-y divide-border [&>li:last-child>a]:pb-0">
        {fragments.map((fragment) => (
          <li key={fragment.href} className="border-border">
            <Link
              href={fragment.href}
              scroll
              className="group grid grid-cols-[7rem_minmax(0,1fr)] sm:items-center items-start gap-2 py-[18px] outline-none transition-colors focus-visible:bg-muted/60 sm:grid-cols-[3rem_minmax(0,1fr)]"
            >
              <time dateTime={fragment.year} className="text-foreground/58">
                {fragment.year}
              </time>
              <span className="min-w-0">
                <span className="text-foreground underline-offset-4 group-hover:underline group-focus-visible:underline">
                  {fragment.title}
                </span>
                <span className="ml-2 text-foreground/50">
                  {fragment.topic}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
