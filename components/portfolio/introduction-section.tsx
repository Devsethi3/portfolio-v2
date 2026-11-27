import Link from "next/link"

export function IntroductionSection() {
  return (
    <section
      aria-labelledby="introduction-heading"
      className="relative space-y-6 mt-6"
    >
      <div className="geist-portfolio-type space-y-5 leading-6 font-normal tracking-normal text-foreground/70 text-sm sm:leading-5">
        <h1 id="introduction-heading" className="max-w-2xl">
          Hey, I'm <span className="text-foreground">Dev</span>, a product
          engineer and full-stack developer from Delhi, India. I build useful
          software and never ship ugly.
        </h1>
        <p>
          I&apos;ve built products from 0 → 1,
          including internal CMS tools, mobile apps, and a <span className="text-foreground">Playwright-powered checker</span> that flags missing text and keyboard navigation issues on
          AI-built websites and migrated backends and tested.
        </p>
        <p>
          Previously, I worked as a{" "}
          <span className="text-foreground">Founding Engineer</span> at{" "}
             <Link
            href="https://xocket.sh"
            className="text-foreground underline-offset-2 underline"
          >
            Xocket
          </Link>. Since then, I've
          built{" "}
          <Link
            href="https://clause.page"
            className="text-foreground underline-offset-2 underline"
          >
            Clause
          </Link>
          , a SaaS for creating and managing contracts, and{" "}
          <Link
            href="https://notch.devsethi.me"
            className="text-foreground underline-offset-2 underline"
          >
            Notch
          </Link>
          , an open-source toast library.
        </p>
        {/* <p>
          I work across design and engineering, from the first pixel to
          production. I care about the little details, smooth interactions, and
          making software feel as good as it works.
        </p> */}

        <p>
          Reach out to me{" "}
          <a
            href="https://x/imsethidev"
            className="inline-flex text-sm text-foreground hover:underline underline-offset-2"
          >
            @imsethidev
          </a>
          . I'm open to work.
        </p>
      </div>
    </section>
  )
}
