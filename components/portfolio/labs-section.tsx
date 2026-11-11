"use client"

import { FlowPagination } from "@/components/lab-previews/flow-pagination"
import { GlassButtons } from "@/components/lab-previews/glass-buttons"
import { GlassCarousel } from "@/components/lab-previews/glass-carousel"
import { SaasMetrics3DLab } from "@/components/labs/saas-metrics-3d-lab"
import { GlassStackPicker } from "@/components/glass-stack-picker"
import { BudgetInsightCard } from "@/components/labs/budget-insight-card"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { CharacterFacialAnimation } from "../interior/character-facial-animation"
import { ComponentShowcase } from "./component-showcase"
import { MembersGrowth } from "@/components/labs/members-growth"
import { RollerStepperDemo } from "@/components/roller-stepper"
import { DepthSearchInputLab } from "@/components/labs/depth-search-input"
import { GlassTimerButtonLab } from "@/components/labs/glass-timer-button"
import { IphoneDuo } from "@/components/labs/iphone-duo"

const showcaseItems = [
  {
    id: "glass-carousel",
    component: (
      <div className="origin-center scale-[0.72]">
        <GlassCarousel />
      </div>
    ),
  },

  {
    id: "glass-stack-picker",
    component: <GlassStackPicker />,
  },
  { id: "iphone-duo", component: <IphoneDuo /> },

  {
    id: "roller-stepper",
    component: <RollerStepperDemo showcase />,
  },

  {
    id: "glass-buttons",
    component: <GlassButtons className="w-full" />,
  },

  { id: "members-growth", component: <MembersGrowth /> },

  // {
  //   id: "saas-metrics-3d",
  //   component: <SaasMetrics3DLab />,
  // },
  // {
  //   id: "glass-timer-button",
  //   component: <GlassTimerButtonLab />,
  // },
  {
    id: "depth-search-input",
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
      <CharacterFacialAnimation className="absolute inset-0 aspect-auto h-auto w-auto rounded-[inherit] border-0 bg-transparent focus-visible:ring-1 focus-visible:ring-foreground/20 focus-visible:ring-offset-0 focus-visible:ring-inset" />
    ),
  },

  // {
  //   id: "budget-insight",
  //   component: <BudgetInsightCard />,
  // },
] as const

export function LabsSection() {
  return (
    <section id="labs" aria-labelledby="labs-heading" className="py-12">
      <div className="mb-5 flex items-center justify-between text-xs">
        <h2 id="labs-heading" className="font-medium text-foreground/50">
          labs <span className="mx-1.5">/</span>
          <span>{showcaseItems.length}</span>
        </h2>
        <a
          href="#labs"
          className="group inline-flex items-center gap-1 text-xs text-foreground/50 transition-colors hover:text-foreground focus-visible:text-foreground"
        >
          labs.devsethi.me
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            strokeWidth={2}
            className="size-3"
          />
        </a>
      </div>
      <div className="[--info:oklch(0.715_0.151_244)] [--spectrum-peach:oklch(0.88_0.09_49)] [--spectrum-violet:oklch(0.65_0.21_292)] [--success:oklch(0.728_0.204_151.5)]">
        <ComponentShowcase items={showcaseItems} />
      </div>
    </section>
  )
}
