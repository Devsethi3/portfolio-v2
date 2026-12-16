import Link from "next/link"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { PortfolioSectionHeading } from "./portfolio-section-heading"
import { WorkIcon, type WorkIconKind } from "./work-icon"

const work = [
  {
    company: "Clause page",
    summary: "Create | Manage | Track contracts for your business",
    icon: "clause",
    href: "/work/clause",
  },
  {
    company: "Archway architecture",
    summary: "Open-source system architecture canvas",
    icon: "archway",
    href: "/work/archway",

  },
  {
    company: "Notch Toast",
    summary: "Morphing toast notifications for React",
    icon: "pixel",
    href: "/work/notch-toast",

  },
  {
    company: "Pixel | Shaders Library",
    summary: "Open-source shader backgrounds for React",
    icon: "orbit",
    href: "/work/pixel",

  },
  // {
  //   company: "Revo workspace",
  //   summary: "Collaborative messaging tool for Teams",
  //   icon: "revo",
  //   href: "/work/clause",
  // },
] satisfies { company: string; summary: string; icon: WorkIconKind; href?: string }[]

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="geist-portfolio-type text-sm leading-5 font-medium tracking-normal text-foreground/58"
    >
      <PortfolioSectionHeading
        id="work-heading"
        label="work"
        count={work.length}
        href="#work"
        subheading="All work"
      />

      <ul className="group/work-list -mt-3 [&>li:last-child>a]:pb-0">
        {work.map((item) => {
          const content = (
            <>
              <WorkIcon kind={item.icon} />

              <span className="min-w-0 flex-1 text-sm">
                <span className="block underline-offset-4 group-hover/item:underline group-focus-visible/item:underline text-foreground">
                  {item.company}
                </span>
                <span className="block sm:text-sm text-xs truncate text-foreground/60">
                  {item.summary}
                </span>
              </span>

              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={2}
                className="size-3.5 shrink-0 text-muted-foreground transition-all duration-200 group-hover/item:text-foreground group-focus-visible/item:text-foreground"
              />
            </>
          )

          return (
            <li
              key={item.company}
              className="transition-opacity duration-300 ease-out group-hover/work-list:opacity-35 focus-within:!opacity-100 hover:!opacity-100"
            >
              <Link
                href={item.href ?? "/#work"}
                className="group/item flex items-center gap-5 py-3 outline-none"
              >
                {content}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
