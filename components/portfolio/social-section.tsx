"use client"

import Link from "next/link"
import { useState } from "react"
import { play } from "cuelume"
import { FlowText } from "@/components/ui/hydration-timeline/flow-text"
import { PortfolioSectionHeading } from "./portfolio-section-heading"

const email = "work.devsethi@gmail.com"

const socialLinks = [
  { label: "X", value: "@imsethidev", href: "https://x.com/imsethidev" },
  { label: "GitHub", value: "Devsethi3", href: "https://github.com/Devsethi3" },
  { label: "Medium", value: "@imsethidev", href: "https://medium.com/@imsethidev" },
  {
    label: "LinkedIn",
    value: "Dev Prasad Sethi",
    href: "https://www.linkedin.com/in/dev-prasad-sethi-3a0b4b1a6",
  },
]

export function SocialSection() {
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    play("warning", { emphasis: "subtle" })
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="geist-portfolio-type text-sm leading-5 font-normal tracking-normal text-foreground/58"
    >
      <PortfolioSectionHeading
        id="contact-heading"
        label="Contact"
        count={socialLinks.length + 1}
        href={`mailto:${email}`}
        subheading="get in touch"
      />
      <ul className="space-y-1">
        <li className="grid grid-cols-[minmax(5rem,10rem)_minmax(0,1fr)_auto] items-start gap-x-2">
          <span className="text-foreground/58">Email</span>
          <a
            href={`mailto:${email}`}
            className="min-w-0 break-all text-foreground hover:underline sm:break-normal"
          >
            {email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="w-[4.25em] text-right text-foreground/58 transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-live="polite"
          >
            <FlowText
              text={copied ? "Copied" : "Copy"}
              value={copied ? 1 : 0}
              duration={165}
              stagger={8}
            />
          </button>
        </li>
        {socialLinks.map((link) => (
          <li
            key={link.label}
            className="grid grid-cols-[minmax(5rem,10rem)_minmax(0,1fr)_auto] items-start gap-x-2"
          >
            <span className="text-foreground/58">{link.label}</span>
            <Link
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 text-foreground hover:underline"
            >
              {link.value}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
