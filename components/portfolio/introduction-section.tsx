import Link from "next/link"

export function IntroductionSection() {
  return (
    <section
      aria-labelledby="introduction-heading"
      className="relative space-y-6 mt-6"
    >
      <div className="geist-portfolio-type space-y-5 leading-6 font-normal tracking-normal text-foreground/70 sm:text-sm text-[15px] sm:leading-5">
        <h1 id="introduction-heading" className="max-w-2xl">
          Hey, I&apos;m <span className="text-foreground">Dev</span>, a product
          engineer from Delhi, India.
        </h1>
        <p>
          I&apos;ve built products from 0 → 1, including internal CMS tools,
          mobile apps, and a <span className="">Playwright-powered checker</span> for
          accessibility issues on AI-built websites.
        </p>
        <p className="lg:block hidden">
          Previously, I worked as a{" "}
          <span className="text-foreground">Founding Engineer</span> at{" "}
          <Link
            href="https://xocket.sh"
            target="_blank"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"          >
            Xocket
          </Link>. Since then, I&apos;ve
          built{" "}
          <Link
            target="_blank"

            href="https://clause.page"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"          >
            Clause
          </Link>
          , a SaaS for creating and managing contracts, and{" "}
          <Link
            target="_blank"

            href="https://notch.devsethi.me"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors">
            Notch
          </Link>
          , an open-source toast library.
        </p>
        <p className="lg:hidden block">
          Previously, I worked as a{" "}
          <span className="text-foreground">Founding Engineer</span> at{" "}
          <Link
            href="https://xocket.sh"
            target="_blank"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"
          >
            Xocket
          </Link>. Since then, I&apos;ve
          built{" "}
          <Link
            target="_blank"

            href="https://clause.page"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"
          >
            Clause
          </Link>
          , a SaaS for creating and managing contracts, and{" "}
          <Link
            target="_blank"

            href="https://notch.devsethi.me"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"
          >
            Notch
          </Link>
          , an toast library.
        </p>
        {/* <p>
          I work across design and engineering, from the first pixel to
          production. I care about the little details, smooth interactions, and
          making software feel as good as it works.
        </p> */}

        <p>
          Find me on{" "}
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href="https://x.com/imsethidev"
            className="text-foreground hover:underline underline-offset-2"
          >
            @imsethidev
          </Link>
          {" "}or reach out via{" "}
          <Link
            href="mailto:work.devsethi@gmail.com"
            className="text-foreground hover:underline underline-offset-2"
          >
            email
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
