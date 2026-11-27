"use client"

import { useEffect, useState } from "react"

export type CaseStudyIndexItem = {
  id: string
  label: string
}

export function CaseStudyIndex({ items }: { items: CaseStudyIndexItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "")

  useEffect(() => {
    const sections = items
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    if (!sections.length) return

    const observer = new IntersectionObserver(
      () => {
        const readingLine = window.innerHeight * 0.4
        const current = sections
          .map((section) => ({
            section,
            top: section.getBoundingClientRect().top,
          }))
          .filter(({ top }) => top <= readingLine)
          .sort((a, b) => b.top - a.top)[0]?.section

        setActiveId(current?.id ?? sections[0].id)
      },
      { rootMargin: "-22% 0px -66% 0px", threshold: 0 }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [items])

  return (
    <nav
      aria-label="Case study sections"
      className="-mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:sticky lg:top-[24vh] lg:mx-0 lg:self-start lg:overflow-visible lg:px-0"
    >
      <ul className="flex w-max min-w-full gap-1 lg:w-auto lg:min-w-0 lg:flex-col">
        {items.map(({ id, label }) => {
          const isActive = activeId === id

          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(id)}
                className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm font-normal transition-colors lg:whitespace-normal ${
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
