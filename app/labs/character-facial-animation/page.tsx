import { createPageMetadata } from "@/lib/seo"
import { CharacterFacialAnimation } from "@/components/interior/character-facial-animation"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Character Facial Animation",
  description:
    "An expressive character that follows the pointer and changes mood when activated.",
  path: "/labs/character-facial-animation",
})

const notes = [
  {
    label: "Expression",
    text: "Click or tap the character to move through a set of distinct moods.",
  },
  {
    label: "Gaze",
    text: "On pointer devices, the eyes and body gently follow the cursor; touch input keeps the pose stable.",
  },
  {
    label: "Motion",
    text: "Blinking and expression changes adapt to the system reduced-motion preference.",
  },
]

export default function CharacterFacialAnimationPage() {
  return (
    <LabDetailLayout
      previewId="character-facial-animation"
      title="Character Facial Animation"
      description="A little character study in gaze, expression, and the personality that motion can add to an interface."
      instructions="Move your pointer over the character, then click to change its mood"
      notes={notes}
    >
      <section
        aria-label="Interactive character animation demo"
        className="mt-6 grid min-h-[26rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <div className="w-full max-w-[32rem]">
          <CharacterFacialAnimation className="!border-0 !bg-transparent" />
        </div>
      </section>
    </LabDetailLayout>
  )
}
