import { CaseStudiesSection } from "@/components/portfolio/case-studies-section"
import { SocialSection } from "@/components/portfolio/social-section"
import { IntroductionSection } from "@/components/portfolio/introduction-section"
import { LabsSection } from "@/components/portfolio/labs-section"
import { LandingPageShell } from "@/components/portfolio/landing-page-shell"
import { WorkSection } from "@/components/portfolio/work-section"
import { PortfolioHeader } from "@/components/portfolio/portfolio-header"
import Footer from "@/components/footer"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export default function Page() {
  return (
    <ScrollFadeViewport mobileFade={false}>
      <LandingPageShell>
        <main id="top" className="px-3 bg-[#FAFAFA] dark:bg-background pt-6 pb-16 sm:px-6 geist-portfolio-type">
          <PortfolioHeader />
          <div className="mx-auto flex max-w-lg flex-col gap-20">
            <IntroductionSection />
            <LabsSection />
            <WorkSection />
            <CaseStudiesSection />
            <SocialSection />

            {/* <GitHubContributions /> */}
          </div>
        </main>
        <Footer />
      </LandingPageShell>
    </ScrollFadeViewport>
  )
}
