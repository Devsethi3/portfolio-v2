"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { bind, setEnabled, unlock } from "cuelume"
import { GlassCarousel } from "@/components/lab-previews/glass-carousel"
import { ComponentShowcase } from "./component-showcase"
import { isSoundMuted, subscribeSoundMuted } from "@/lib/sound"
import { PortfolioSectionHeading } from "./portfolio-section-heading"

const GlassStackPicker = dynamic(
  () => import("../glass-stack-picker").then((module) => module.GlassStackPicker),
  { ssr: false }
)
const SoftIconsLab = dynamic(
  () => import("../labs/soft-icons-lab").then((module) => module.SoftIconsLab),
  { ssr: false }
)
const RollerStepperDemo = dynamic(
  () => import("@/components/roller-stepper").then((module) => module.RollerStepperDemo),
  { ssr: false }
)
const HydrationTimeline = dynamic(
  () => import("../ui/hydration-timeline").then((module) => module.HydrationTimeline),
  { ssr: false }
)
const GlassTimerButtonLab = dynamic(
  () => import("../labs/glass-timer-button").then((module) => module.GlassTimerButtonLab),
  { ssr: false }
)
const SaasMetrics3DLab = dynamic(
  () => import("../labs/saas-metrics-3d-lab").then((module) => module.SaasMetrics3DLab),
  { ssr: false }
)
const DepthSearchInputLab = dynamic(
  () => import("../labs/depth-search-input").then((module) => module.DepthSearchInputLab),
  { ssr: false }
)
const CharacterFacialAnimation = dynamic(
  () => import("../interior/character-facial-animation").then((module) => module.CharacterFacialAnimation),
  { ssr: false }
)

const showcaseItems = [
  // {
  //   id: "shared-list-stack",
  //   component: <SharedListStack />,
  // },
  {
    id: "glass-carousel",
    label: "Glass Carousel",
    detailsHref: "/labs/glass-carousel",
    component: (
      <div className="origin-center scale-[0.72]">
        <div className="pointer-events-auto">
          <GlassCarousel />
        </div>
      </div>
    ),
  },

  // {
  //   id: "glass-stack-picker",
  //   defer: true,
  //   detailsHref: "/labs/glass-stack-picker",
  //   component: <GlassStackPicker className="pointer-events-auto" />,
  // },
  {
    id: "soft-icons",
    defer: true,
    detailsHref: "/labs/soft-icons",
    component: (
      <div className="pointer-events-auto w-full max-w-[360px]">
        <SoftIconsLab />
      </div>
    ),
  },
  {
    id: "roller-stepper",
    defer: true,
    detailsHref: "/labs/roller-stepper",
    component: (
      <div className="pointer-events-auto h-[26rem]  w-[28rem] max-w-full">
        <RollerStepperDemo showcase />
      </div>
    ),
  },
  {
    id: "hydration-timeline",
    defer: true,
    detailsHref: "/labs/hydration-timeline",
    recreation: {
      author: "@frannyfx",
      avatarUrl:
        "https://pbs.twimg.com/profile_images/1987890013313314816/SQEFWefV_400x400.jpg",
    },
    component: (
      <div className="pointer-events-auto w-[266px] -translate-y-2.5">
        <HydrationTimeline />
      </div>
    ),
  },

  {
    id: "glass-timer-button",
    defer: true,
    detailsHref: "/labs/glass-timer-button",
    disableSharedTransition: true,
    component: <GlassTimerButtonLab />,
  },

  // {
  //   id: "glass-buttons",
  //   detailsHref: "/labs/glass-buttons",
  //   disableSharedTransition: true,
  //   component: <GlassButtons className="pointer-events-auto w-full" />,
  //   recreation: withAnimationRecreation,
  // },
  // {
  //   id: "iphone-duo",
  //   component: <IphoneDuo />,
  //   recreation: withAnimationRecreation,
  // },
  // { id: "members-growth", component: <MembersGrowth /> },

  {
    id: "saas-metrics-3d",
    defer: true,
    detailsHref: "/labs/saas-metrics-3d",
    component: <SaasMetrics3DLab />,
  },

  {
    id: "depth-search-input",
    defer: true,
    detailsHref: "/labs/search-input",
    component: <DepthSearchInputLab />,
  },
  // {
  //   id: "flow-pagination",
  //   component: (
  //     <div className="origin-center scale-[0.7]">
  //       <FlowPagination />
  //     </div>
  //   ),
  // },

  {
    id: "character-facial-animation",
    defer: true,
    component: (
      <CharacterFacialAnimation className="pointer-events-auto absolute inset-8 aspect-auto h-auto w-auto rounded-[inherit] border-0 bg-transparent focus-visible:ring-1 focus-visible:ring-foreground/20 focus-visible:ring-offset-0 focus-visible:ring-inset" />
    ),
    detailsHref: "/labs/character-facial-animation",
  },

  // {
  //   id: "budget-insight",
  //   component: <BudgetInsightCard />,
  // },
] as const

export function LabsSection() {
  useEffect(() => {
    const syncEnabled = () => {
      const enabled = !isSoundMuted()
      setEnabled(enabled)
      if (enabled) void unlock()
    }
    syncEnabled()

    const unbind = bind()
    const unsubscribe = subscribeSoundMuted(syncEnabled)
    return () => {
      unsubscribe()
      unbind()
    }
  }, [])

  return (
    <section id="labs" aria-labelledby="labs-heading" className='-mt-10'>
      <PortfolioSectionHeading
        id="labs-heading"
        label="labs"
        count={showcaseItems.length}
        href="#labs"
        subheading="experimental components"
      />
      <div className="[--info:oklch(0.715_0.151_244)] [--spectrum-peach:oklch(0.88_0.09_49)] [--spectrum-violet:oklch(0.65_0.21_292)] [--success:oklch(0.728_0.204_151.5)]">
        <ComponentShowcase items={showcaseItems} />
      </div>
    </section>
  )
}
