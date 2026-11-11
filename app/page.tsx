import { GitHubContributions } from "@/components/github-contributions"
import PixelBoatingScene from "@/components/pixel-boating-scene"
import PixelFishingScene from "@/components/pixel-fishing-scene"
import PixelKoiPond from "@/components/pixel-koi-pond"
import PixelPondScene from "@/components/pixel-pond-scene"
import { CaseStudiesSection } from "@/components/portfolio/case-studies-section"
import { DevWordmark } from "@/components/portfolio/dev-wordmark"
import { GithubContributionsSection } from "@/components/portfolio/github-contributions-section"
import { IntroductionSection } from "@/components/portfolio/introduction-section"
import { LabsSection } from "@/components/portfolio/labs-section"
import { MoonlitDock } from "@/components/portfolio/moonlit-dock"
import { LandingPageShell } from "@/components/portfolio/landing-page-shell"
import { WorkSection } from "@/components/portfolio/work-section"

export default function Page() {
  return (
    <>
      <LandingPageShell>
        <main className="relative px-6 py-16">
          <div className="absolute inset-x-0 top-0 flex h-16 items-center justify-center">
            <DevWordmark />
          </div>
          <div className="mx-auto flex max-w-lg flex-col gap-6">
            {/* <PixelFishingScene /> */}
            {/* <PixelPondScene className="w-[97.125%] max-w-full self-center md:w-[104.0625%]" /> */}
            <IntroductionSection />
            {/* <PixelBoatingScene /> */}
            {/* <PixelKoiPond /> */}
            {/* <MoonlitDock /> */}
            <LabsSection />
            <WorkSection />
            <CaseStudiesSection />

            <GitHubContributions />
          </div>
        </main>
      </LandingPageShell>
    </>
  )
}
