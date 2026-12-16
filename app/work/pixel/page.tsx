import { ArrowTurnBackwardIcon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { createPageMetadata } from "@/lib/seo"
import Link from "next/link"
import { ThemeToggle } from "@/components/portfolio/theme-toggle"

export const metadata = createPageMetadata({
  title: "Pixel - Shader backgrounds for React and Next.js",
  description:
    "An open-source collection of production-ready shader backgrounds for React and Next.js, with previews and shadcn CLI installation.",
  path: "/work/pixel",
  image: {
    path: "/pixel.png",
    width: 1626,
    height: 898,
    alt: "Pixel shader library website with a colorful shader background",
  },
})

const technologies = [
  "React",
  "Next.js",
  "TypeScript",
  "WebGL",
  "Paper Design Shaders",
  "shadcn CLI",
]

export default function PixelCaseStudyPage() {
  return (
    <main className="geist-portfolio-type min-h-dvh px-6 py-16 sm:px-10 sm:py-24">
      <article className="mx-auto max-w-[640px]">
        <header>
          <div className="mb-6 flex items-center justify-between">
            <Link href="/#work" className="group flex cursor-pointer items-center gap-2 hover:underline">
              <HugeiconsIcon
                icon={ArrowTurnBackwardIcon}
                strokeWidth={2.5}
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              <span className="text-sm font-medium">Back</span>
            </Link>
            <ThemeToggle />
          </div>
          <p className="text-[15px] font-medium text-foreground/40">
            Founder &amp; Engineer / 2026
          </p>
          <h1 className="font-medium">Pixel</h1>
          <p className="mt-5 text-[15px] font-medium text-foreground/65">
            An open-source collection of production-ready shader backgrounds
            for React and Next.js. Preview each effect, then add it to a project
            with the shadcn CLI.
          </p>
          <p className="mt-5 text-[15px] font-medium text-foreground/40">
            {technologies.join(" · ")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              href="https://pixel.devsethi.site"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
            >
              Visit site
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-4"
                strokeWidth={2}
              />
            </Link>
            <Link
              href="https://github.com/Devsethi3/pixel"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
            >
              GitHub
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-4"
                strokeWidth={2}
              />
            </Link>
          </div>
        </header>

        <figure className="mt-10">
          <div className="overflow-hidden rounded-lg border bg-muted p-2">
            <div className="relative aspect-square overflow-hidden rounded-md sm:aspect-[1626/898]">
              <Image
                src="/pixel.png"
                alt="Pixel shader library website with a colorful shader background"
                fill
                sizes="(max-width: 900px) calc(100vw - 3rem), 840px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </figure>

        <section
          className="mt-16 space-y-3 font-medium text-[15px] text-foreground/65"
          aria-labelledby="what-i-did"
        >
          <h2 id="what-i-did" className="mb-5 font-medium text-foreground">
            What I did
          </h2>
          <p>
            Shader backgrounds can make a page feel alive, but setting them up
            often means writing low-level graphics code. I built Pixel to make
            polished shader effects easier to add to React and Next.js projects.
          </p>
          <p>
            I wrapped Paper Design shaders as reusable components and built a
            gallery where developers can preview and compare them. Each effect
            has documentation and can be installed through the shadcn CLI.
          </p>
          <p>
            My goal was to make visual effects quick to explore and practical to
            use in real interfaces. Pixel brings the shader, its options, and
            the install path together in one place.
          </p>
        </section>
      </article>
    </main>
  )
}
