"use client"

import { useEffect } from "react"
import { bind, setEnabled, unlock } from "cuelume"
import { GlassButtons } from "@/components/lab-previews/glass-buttons"
import { GlassCarousel } from "@/components/lab-previews/glass-carousel"
import { CharacterFacialAnimation } from "../interior/character-facial-animation"
import { ComponentShowcase } from "./component-showcase"
import { RollerStepperDemo } from "@/components/roller-stepper"
import { DepthSearchInputLab } from "@/components/labs/depth-search-input"
import { isSoundMuted, subscribeSoundMuted } from "@/lib/sound"
import { GlassStackPicker } from "../glass-stack-picker"
import { SoftIconsLab } from "@/components/labs/soft-icons-lab"
import { PortfolioSectionHeading } from "./portfolio-section-heading"
import { GlassTimerButtonLab } from "../labs/glass-timer-button"
import { SaasMetrics3DLab } from "../labs/saas-metrics-3d-lab"
import { HydrationTimeline } from "../ui/hydration-timeline"

const withAnimationRecreation = {
  author: "withAnimation",
  avatarUrl:
    "https://pbs.twimg.com/profile_images/2094576022234841088/PCtXE_78_400x400.png",
}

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

  {
    id: "glass-stack-picker",
    detailsHref: "/labs/glass-stack-picker",
    component: <GlassStackPicker className="pointer-events-auto" />,
  },
  {
    id: "soft-icons",
    detailsHref: "/labs/soft-icons",
    component: (
      <div className="pointer-events-auto w-full max-w-[360px]">
        <SoftIconsLab />
      </div>
    ),
  },
  {
    id: "roller-stepper",
    detailsHref: "/labs/roller-stepper",
    component: (
      <div className="pointer-events-auto h-[26rem]  w-[28rem] max-w-full">
        <RollerStepperDemo showcase />
      </div>
    ),
  },
  {
    id: "hydration-timeline",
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
    detailsHref: "/labs/saas-metrics-3d",
    component: <SaasMetrics3DLab />,
  },

  {
    id: "depth-search-input",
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
