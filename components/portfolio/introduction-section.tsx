import Image from "next/image"
import { MagicWand04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { ProductEngineerEditor } from "./product-engineer-editor"

const inlineBadge = "inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 align-middle text-sm leading-none font-medium text-foreground transition-colors hover:bg-accent"

export function IntroductionSection() {
  return (
    <section
      aria-labelledby="introduction-heading"
      className="relative space-y-6"
    >

      <div className="space-y-4 font-medium text-foreground/60">
        <p>Hey,</p>
        {/* <div className="absolute -top-1.5 right-5">
    <Image src="/transition.svg" width={20} height={20} alt="icon" />
  </div> */}
        <h1 id="introduction-heading" className="max-w-2xl">
          I'm <span className="text-foreground">Dev</span>, a{" "}
          product engineer and full-stack developer from Delhi, India.
          I care way too much about UX to ship anything ugly.
        </h1>
        <p className="leading-normal">
          I've previously worked with{" "}
          <span className="text-foreground">startups</span> like{" "}
          <Link
            href="https://clause.page"
            target="_blank"
            className={inlineBadge}
          >
            <Image
              src="/xocket-logo.svg"
              alt=""
              width={16}
              height={16}
              className="size-4 rounded-sm"
            />
            Xocket
          </Link>{" "}
          on <span className="">developer tools</span>, SaaS products, internal
          systems. I recently built{" "}
          <Link
            href="https://clause.page"
            target="_blank"
            className={inlineBadge}
          >
            <Image
              src="/clause-logo.png"
              alt=""
              width={16}
              height={16}
              className="size-4 rounded-sm"
            />
            Clause
          </Link>
          , and my{" "}
          <a
            href="#labs"
            className={inlineBadge}
          >
            <HugeiconsIcon
              icon={MagicWand04Icon}
              className="size-3.5"
              strokeWidth={2}
            />
            lab
          </a>{" "}
          is where I experiments.
        </p>
        <p>
          Reach out to me{" "}
          <a
            href="https://github.com/imsethidev"
            className="inline-flex rounded-md bg-muted px-2 py-0.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            @imsethidev
          </a>
          . I'm open to work.
        </p>
      </div>

    </section>
  )
}
