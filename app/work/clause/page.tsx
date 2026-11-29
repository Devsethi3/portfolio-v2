import { createPageMetadata } from "@/lib/seo"
import Image from "next/image"
import Link from "next/link"
import { ClauseCaseStudySidebar } from "@/components/portfolio/clause-case-study-sidebar"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"
import { ScrollProgressBackLink } from "@/components/ui/scroll-progress-back-link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, InternetIcon } from "@hugeicons/core-free-icons"

export const metadata = createPageMetadata({
  title: "Clause - Making contracts feel less complicated",
  description:
    "A product design and engineering case study on building Clause, a contract workflow for freelancers and independent professionals.",
  path: "/work/clause",
})


const caseStudySections = [
  { id: "about", label: "Why I built Clause" },
  { id: "problem", label: "The contract workflow gap" },
  { id: "highlight-templates", label: "Start with a template" },
  { id: "highlight-signing", label: "From draft to signature" },
  { id: "planning", label: "Choose what to build" },
  { id: "execution", label: "Build the whole workflow" },
  { id: "testing", label: "Test the real journey" },
  { id: "landing-page", label: "Explain the product" },
  { id: "branding", label: "Create a trusted identity" },
  { id: "reflection", label: "What the launch taught me" },
]

function SectionHeading({
  number,
  title,
  id,
}: {
  number: string
  title: string
  id: string
}) {
  return (
    <header className="mb-3">
      <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground">
        {number}
      </p>
      <h2
        id={id}
        className="mt-3 text-base leading-snug text-balance text-foreground"
      >
        {title}
      </h2>
    </header>
  )
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: string[][]
}) {
  return (
    <div className="mt-7 overflow-x-auto rounded-2xl bg-background">
      <table className="w-full min-w-[620px] border-separate border-spacing-1 text-left text-sm">
        <thead className="text-xs text-foreground/50 uppercase">
          <tr>
            {headers.map((header, index) => (
              <th
                key={header}
                className={`border bg-muted px-4 py-3 font-normal text-foreground ${index === 0 ? "rounded-tl-xl" : ""
                  } ${index === headers.length - 1 ? "rounded-tr-xl" : ""}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${row[0]}-${index}`}>
              {row.map((cell, cellIndex) => (
                <td
                  key={`${cell}-${cellIndex}`}
                  className={`px-4 py-3 ${index === rows.length - 1
                    ? `bg-primary/10 ${cellIndex === 0 ? "rounded-bl-xl" : ""} ${cellIndex === row.length - 1 ? "rounded-br-xl" : ""}`
                    : "border bg-muted/20"
                    } ${cellIndex === 0 ? "font-normal text-foreground" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ProductImage({
  src,
  alt,
  width,
  height,
}: {
  src: string
  alt: string
  width: number
  height: number
}) {
  return (
    <figure className="mt-8 overflow-hidden">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 1024px) calc(100vw - 2.5rem), 688px"
        className="h-auto w-full rounded-xl"
      />
    </figure>
  )
}

export default function ClauseCaseStudyPage() {
  return (
    <ScrollFadeViewport>
      <main className="geist-portfolio-type min-h-dvh bg-background px-3 py-16 font-normal text-foreground sm:px-10 sm:py-20 lg:px-16">
        <div className="mx-auto max-w-[1076px] lg:grid lg:grid-cols-[236px_minmax(0,688px)] lg:gap-x-[100px]">
          <aside className="mb-4 sm:mb-12 lg:sticky lg:top-20 lg:mb-0 lg:h-[calc(100dvh-10rem)]">
            <ScrollProgressBackLink
              href="/#work"
              className="mt-7 sm:m-7"
            />
            <ClauseCaseStudySidebar sections={caseStudySections} />
          </aside>

          <article className="min-w-0">
            <header className="pt-4 pb-10 sm:pb-12">
              <p className="text-xs text-foreground/65">Case Study · 2026</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <Link href='https://clause.page' target="_blank" className="group flex shrink-0 items-center gap-2">
                  <Image
                    src="/clause-logo.png"
                    alt="Clause logo"
                    width={60}
                    height={60}
                    className="size-6 rounded-sm object-cover"
                  />
                  <h1 className="text-xl text-foreground underline">Clause</h1>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className='size-3.5 opacity-0 group-hover:opacity-100' />
                </Link>

                <ul aria-label="Project categories" className="flex min-w-0 flex-wrap justify-start gap-2 sm:justify-end">
                  {["SaaS", "Freemium", "Professional"].map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border/70 px-3 py-1 text-xs leading-5 text-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 text-foreground/65 text-sm">
                A simpler way for freelancers and independent professionals to
                create, customize, send, sign, and manage contracts without
                getting lost in documents and disconnected workflows.
              </p>
            </header>

            <div className="">
              <div className="">
                <Image
                  src="/clause-4.png"
                  alt="Clause contract workspace showing agreement editing and document preview"
                  width={1536}
                  height={824}
                  sizes="(max-width: 1024px) calc(100vw - 2.5rem), 688px"
                  className="aspect-[1536/824] w-full rounded-md object-contain"
                />
              </div>
            </div>

            <div className="mt-14 space-y-16 text-sm leading-normal text-foreground/65 sm:mt-16">
              <section id="about" aria-labelledby="about-heading" className="scroll-mt-24">
                <SectionHeading number="01 / THE IDEA" title="I wanted contracts to feel less like paperwork." id="about-heading" />
                <div className="space-y-3 leading-normal">
                  <p>I started Clause after noticing how much busywork sat between agreeing to a project and actually starting it. A contract should help both people feel clear about the work. Creating one shouldn’t become a project of its own.</p>
                  <p>I built Clause independently in 2026, taking it from the first product decisions through design, development, testing, and launch. I wanted to make a focused tool for freelancers and independent professionals.</p>
                  <p>The goal was to bring the essential steps together:</p>
                  <ul className="list-disc space-y-2 pl-5 marker:text-foreground/40">
                    <li>Start with an agreement that fits the work.</li>
                    <li>Customize and review it in one place.</li>
                    <li>Send it for signing, then keep track of what happened.</li>
                  </ul>
                  <p>That became Clause: a simpler path from a client agreement to a signed contract you can find again.</p>
                </div>
                <DataTable headers={["Area", "What Clause provides"]} rows={[
                  ["Contract creation", "Reusable templates for common professional agreements"],
                  ["Customization", "Editable details, contract content, and visual styles"],
                  ["Signing", "A way to request and collect signatures"],
                  ["Organization", "A dashboard for managing contracts"],
                  ["Tracking and export", "Contract events, an audit trail, and professional PDF documents"],
                ]} />
              </section>

              <section id="problem" aria-labelledby="problem-heading" className="scroll-mt-24">
                <SectionHeading number="02 / THE FRICTION" title="A straightforward agreement took too many disconnected steps." id="problem-heading" />
                <div className="space-y-4">
                  <p>The contract workflow was spread across tools. A freelancer could find a template online, edit a copy, export a PDF, email it to a client, and then search through messages later to see whether it had been signed.</p>
                  <p>Each step was manageable on its own. Together, they created friction at the moment people wanted to focus on starting the work.</p>
                  <p>I focused on the recurring pain points:</p>
                  <ul className="list-disc space-y-2 pl-5 marker:text-foreground/40">
                    <li>Starting from a blank page or an old document.</li>
                    <li>Re-entering names, dates, payment terms, and project details.</li>
                    <li>Switching between an editor, PDF tools, email, and signing services.</li>
                    <li>Losing visibility once a contract left the editor.</li>
                  </ul>
                  <p>I wasn’t trying to replace every contract platform. I wanted to make the common freelancer-to-client agreement easier to prepare, send, and manage.</p>
                </div>
                <DataTable headers={["Friction", "What it means", "Opportunity"]} rows={[
                  ["Starting from scratch", "Searching for a suitable agreement or reusing an old document", "Start with relevant templates"],
                  ["Manual editing", "Repeatedly updating names, dates, and contract details", "Make common details easier to customize"],
                  ["Fragmented workflow", "Switching between editors, PDF tools, and email", "Bring the steps into one experience"],
                  ["Inconsistent documents", "Different formatting across agreements", "Offer consistent document styles"],
                  ["Poor visibility", "Uncertainty about an agreement’s status", "Show contract status and events together"],
                ]} />
                <aside className="mt-8 rounded-2xl bg-muted/50 p-4 sm:p-6">
                  <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground">THE QUESTION I WANTED TO ANSWER</p>
                  <p className="mt-2 text-foreground">What if creating a contract felt less like preparing paperwork and more like completing a simple, guided task?</p>
                </aside>
                <p className="mt-5 text-sm leading-normal">This began as a product hypothesis informed by examining the workflow and existing tools, rather than a formal user research study. The friction I identified still needed validation with actual users.</p>
                <ProductImage src="/clause-screen.png" alt="Clause agreement preview showing the client-facing contract style" width={1919} height={1079} />
              </section>

              <section id="highlight-templates" aria-labelledby="highlight-templates-heading" className="scroll-mt-24">
                <SectionHeading number="03 / THE FIRST STEP" title="Start with a useful draft, not a blank page." id="highlight-templates-heading" />
                <p className="mb-5 font-mono text-xs text-muted-foreground">FOCUS · TEMPLATES, CUSTOMIZATION, AND DOCUMENT EXPERIENCE</p>
                <div className="space-y-4">
                  <p>One of the first things I wanted to avoid was the <span className="text-foreground">blank-page problem</span>. A blank document gives users freedom, but it also asks them to decide what belongs in a contract, how it should be structured, and which details need changing. For someone who doesn’t write agreements regularly, that is a lot of work before they can even begin.</p>
                  <p>I made <span className="text-foreground">templates</span> the starting point. Instead of opening an empty editor, users could choose an agreement for the work they were doing and customize it with their own information. I started with a small collection and expanded it across common freelance and service work, including software development, consulting, design, photography, copywriting, and social media management.</p>
                  <p>The goal wasn’t to create hundreds of templates. It was to cover useful scenarios well enough that people could start without spending too long searching. I also wanted each resulting document to feel intentional, so I introduced styles such as <span className="text-foreground">Aurora and Ledger</span> instead of treating every agreement as the same plain PDF.</p>
                  <p>The design challenge was balancing customization with simplicity. Too many controls would turn <span className="text-foreground">Clause</span> into the complicated editor I was trying to avoid. I focused on making common choices easy while keeping the experience centered on the agreement itself.</p>
                </div>
                <div className='bg-muted border p-1 shadow-sm mt-8 rounded-lg'>
                  <ol className="grid gap-1 sm:grid-cols-3">
                    {[["01", "Choose", "Start with a relevant agreement"], ["02", "Customize", "Edit the terms and presentation"], ["03", "Finalize", "Review, export, or send"]].map(([number, title, description]) => (
                      <li key={number} className="rounded-md border border-border/70 bg-background shadow-sm p-3">
                        <p className="font-mono text-xs text-muted-foreground">{number}</p>
                        <h3 className="mt-4 text-sm font-normal text-foreground">{title}</h3>
                        <p className="mt-2 text-xs leading-normal">{description}</p>
                      </li>
                    ))}
                  </ol>
                </div>
                <aside className="mt-7">Give users enough control to make a contract their own, without making them design the contract themselves.</aside>
                <ProductImage src="/clause-1.png" alt="Clause agreement editor with contract content and a live document preview" width={2638} height={1324} />
              </section>

              <section id="highlight-signing" aria-labelledby="highlight-signing-heading" className="scroll-mt-24">
                <SectionHeading number="04 / THE FULL JOURNEY" title="A contract isn’t finished when the document is written." id="highlight-signing-heading" />
                <p className="mb-5 font-mono text-xs text-muted-foreground">FOCUS · SIGNING, TRACKING, AND CONTRACT MANAGEMENT</p>
                <div className="space-y-4">
                  <p>Early on, I realized a contract generator alone wouldn’t solve the whole problem. The user still needs to share the agreement, get it signed, and keep track of what happened. If those steps take place somewhere else, the workflow is fragmented again.</p>
                  <p>I built a <span className="text-foreground">signing flow</span> and a <span className="text-foreground">dashboard</span> where people could manage contracts and review activity. I also worked on an <span className="text-foreground">audit trail</span> to make important events visible, rather than asking users to reconstruct them from email and downloaded files.</p>
                  <p>This added complexity behind the scenes. A contract was no longer just a document; it had a lifecycle, and the interface needed to represent that clearly. The recipient’s flow needed to stay straightforward too: they shouldn’t need to understand <span className="text-foreground">Clause</span> or navigate a full application just to complete their part.</p>
                </div>
                <DataTable headers={["Stage", "Product responsibility"]} rows={[
                  ["Draft", "Prepare and revise an agreement"],
                  ["Review", "Present the contract before finalizing or sharing"],
                  ["Send", "Initiate a signing request"],
                  ["Sign", "Provide a focused signing experience"],
                  ["Manage", "Keep contracts and their events accessible"],
                ]} />
                <p className="mt-6">A feature can work perfectly on its own and still leave the user with an incomplete experience. Designing the full journey matters more than adding isolated capabilities.</p>
                <ProductImage src="/clause-2.png" alt="Clause signing request with signer status and activity history" width={1919} height={915} />
              </section>

              <section id="planning" aria-labelledby="planning-heading" className="scroll-mt-24">
                <SectionHeading number="05 / CHOOSING THE SCOPE" title="I had to decide what would make the first version useful." id="planning-heading" />
                <div className="space-y-4">
                  <p>The hardest part of planning Clause wasn’t finding features to add. It was deciding what the first version needed to do well. A full document editor, AI-generated contracts, team collaboration, complex approvals, and advanced analytics were all possible—but each one would add complexity before I knew it was needed.</p>
                  <p>So I centered the first release on one clear moment: a freelancer preparing an agreement for a client. I used that journey to separate the essentials from the ideas that could wait.</p>
                </div>
                <ul className="mt-6 space-y-3 border-l border-border pl-5 text-sm leading-normal">
                  <li><span className="text-foreground">Build first:</span> private accounts, templates, customization, PDF export, and a contract dashboard.</li>
                  <li><span className="text-foreground">Support the next step:</span> signing requests, activity history, and clear document styles.</li>
                  <li><span className="text-foreground">Leave room for later:</span> team collaboration and AI generation, until the core workflow proved useful.</li>
                </ul>
                <DataTable headers={["Area", "Priority", "Reasoning"]} rows={[
                  ["Authentication", "Essential", "Give users a private workspace"],
                  ["Templates and customization", "Essential", "Remove the blank-page problem and make agreements reusable"],
                  ["PDF generation", "Essential", "Produce a shareable document"],
                  ["Dashboard", "Essential", "Keep contracts organized"],
                  ["Signing requests and audit trail", "Important", "Support the next step and make activity visible"],
                  ["Document styles", "Important", "Improve the final presentation"],
                  ["Team collaboration and AI generation", "Deferred", "Add complexity beyond the initial audience and core workflow"],
                ]} />
                <p className="mt-7">I also introduced a free plan limited to three contracts per month, while reserving features such as email sending and watermark removal for Pro. The intention was to let people experience the core product before needing to pay, with more advanced workflow features available through an upgrade.</p>
                <div className='bg-muted mt-5 border p-1 rounded-xl shadow-sm'>
                  <div className="border rounded-xl border-border/70 p-5 sm:p-7 bg-background">
                    <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground">SIMPLIFIED USER JOURNEY</p>
                    <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[["Dashboard", "Start a new contract"], ["Template selection", "Choose an agreement type"], ["Customize & review", "Edit details, terms, and style"], ["Export PDF", "Save the document"], ["Send to sign", "Request a signature"], ["Manage contracts", "View documents and activity"]].map(([step, detail], index) => (
                        <li key={step} className="border-t border-border/70 pt-3">
                          <p className="font-mono text-xs text-muted-foreground">0{index + 1}</p>
                          <p className="mt-2 text-sm font-normal text-foreground">{step}</p>
                          <p className="mt-1 text-sm">{detail}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
                <p className="mt-6">Each screen needed a clear job: the dashboard for orientation and management, templates for getting started, the editor for customization, and the signing experience for completing the agreement. I didn’t want people to learn the whole product before they could do something useful. The recurring principle was to make the next action obvious.</p>
              </section>

              <section id="execution" aria-labelledby="execution-heading" className="scroll-mt-24">
                <SectionHeading number="06 / BUILDING" title="I connected the screens, documents, and account logic." id="execution-heading" />
                <div className="space-y-4">
                  <p>I built Clause with Next.js and TypeScript, using Tailwind CSS and shadcn/ui for the interface, Neon PostgreSQL for data, and Better Auth for authentication. I chose a familiar stack so I could focus my time on the product decisions and the contract workflow.</p>
                  <p>As I built each screen, I treated it as part of one connected experience. The dashboard needed to orient people, the editor needed to give the agreement room, and the signing page needed to keep attention on the next action. Shared typography, spacing, and reusable components tied those moments together.</p>
                </div>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    ["The visible work", "Clear forms, document previews, useful empty states, and feedback after each action."],
                    ["The system work", "Private routes, account access, usage limits, document permissions, and reliable signing events."],
                  ].map(([title, description]) => (
                    <li key={title} className="rounded-xl border border-border/70 bg-muted/30 p-4">
                      <h3 className="text-sm font-normal text-foreground">{title}</h3>
                      <p className="mt-2 text-sm leading-normal">{description}</p>
                    </li>
                  ))}
                </ul>
                <DataTable headers={["Layer", "Technology"]} rows={[
                  ["Framework", "Next.js"],
                  ["Language", "TypeScript"],
                  ["Styling", "Tailwind CSS v4"],
                  ["UI components", "shadcn/ui"],
                  ["Authentication", "Better Auth"],
                  ["Database", "Neon PostgreSQL"],
                  ["Analytics", "Umami"],
                ]} />
                <h3 className="mt-9 text-base font-normal text-foreground">Handling the less visible work</h3>
                <div className="mt-4 space-y-4">
                  <p>A large part of a SaaS happens outside its main interface. Authentication, protected routes, account settings, usage limits, database relationships, and document access all have to work together.</p>
                  <p>I had to think through what happens when someone reaches a monthly contract limit, how a signing request connects to the right contract, which pages are private or public, how events are stored and displayed, and how incomplete or invalid input is handled.</p>
                  <p>I also considered access controls and rate limiting for sensitive operations such as authentication and signing requests. These concerns are less visible in the finished design, but they affect whether people can trust the product with private documents.</p>
                </div>
                <h3 className="mt-9 text-base font-normal text-foreground">Balancing quality and shipping</h3>
                <p className="mt-4">I had to learn when to stop refining. It’s easy to spend hours adjusting an interface, especially when you care about visual design, but a polished screen doesn’t help if the workflow is incomplete. I learned to move between visual refinement and functional work, distinguishing details that improved usability from details that were simply satisfying to polish.</p>
              </section>

              <section id="testing" aria-labelledby="testing-heading" className="scroll-mt-24">
                <SectionHeading number="07 / CHECKING THE DETAILS" title="I tested the whole journey, not just the buttons." id="testing-heading" />
                <p className="mb-5 font-mono text-xs text-muted-foreground">PRODUCT TESTING · INTERACTION REFINEMENT · RELEASE CHECKS</p>
                <div className="space-y-4">
                  <p>As Clause came together, I tried to use it as someone seeing it for the first time. I followed the path from a new account to a finished agreement and asked a simple question at each step: would I know what to do next, and would I trust the result?</p>
                  <p>That kept my attention on the details with the biggest effect on confidence:</p>
                </div>
                <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {[
                    "The agreement preview matches the exported PDF.",
                    "Missing or invalid information is easy to spot and fix.",
                    "Signing status and activity are clear after sending.",
                    "Forms and document views remain usable on mobile.",
                  ].map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-normal">
                      <span aria-hidden className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <DataTable headers={["Area", "What I focused on checking"]} rows={[
                  ["Authentication", "Sign-in, sign-up, and account access"],
                  ["Contract creation", "Template selection and editable fields"],
                  ["Validation", "Missing information and invalid input"],
                  ["PDF output", "Formatting, content, and visual consistency"],
                  ["Signing", "Request and recipient-facing flows"],
                  ["Dashboard and usage", "Contract status, event visibility, plan limits, and monthly resets"],
                  ["Responsive UI", "Layouts, overflow, and touch targets"],
                  ["Error handling", "Clear feedback when something goes wrong"],
                ]} />
                <div className="mt-7 space-y-4">
                  <p>I paid attention to desktop and mobile layouts. Forms, tables, and document previews can become crowded on smaller screens, so the goal was to preserve clarity and functionality within the available space.</p>
                  <p>The most useful checks were end-to-end scenarios: starting as a new account holder, choosing a template, editing the contract, reviewing it, and proceeding to export or signing. Moving through the actual journey helped reveal places where the product could technically work while still asking too much effort from the user.</p>
                </div>
                <aside className="mt-8 rounded-2xl bg-muted/50 p-4 sm:p-6">
                  <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground">WHAT TESTING TAUGHT ME</p>
                  <p className="mt-3 text-foreground">A successful action isn’t always a successful experience.</p>
                  <p className="text-sm leading-normal">A button can work, a form can submit, and a document can generate while the user is still unsure what happened or what to do next. That pushed me to pay closer attention to feedback, states, and transitions.</p>
                </aside>
                <p className="mt-5 text-sm leading-normal">This describes the areas I focused on during product checks; it isn’t a claim that every scenario was formally tested against a documented test suite.</p>
              </section>

              <section id="landing-page" aria-labelledby="landing-page-heading" className="scroll-mt-24">
                <SectionHeading number="08 / TELLING THE STORY" title="The product had to make sense before someone signed up." id="landing-page-heading" />
                <div className="space-y-4">
                  <p>Once the product worked, I still had to help someone understand it before they signed up. I wanted the landing page to answer three things quickly: what Clause does, who it is for, and how it helps with the work in front of them.</p>
                  <p>Instead of leading with a long feature list, I showed the same path the product was built around—from choosing a template to sending an agreement. Screenshots and a short product video made that story tangible.</p>
                </div>
                <DataTable headers={["Section", "Purpose"]} rows={[
                  ["Hero", "Explain the product and establish the primary action"],
                  ["Product preview", "Show what the application looks like"],
                  ["Templates and customization", "Demonstrate how people start and tailor agreements"],
                  ["Signing and management", "Show the broader workflow"],
                  ["Pricing and final action", "Explain Free and Pro and offer a clear next step"],
                ]} />
                <div className="mt-7 space-y-4">
                  <p>The page needed enough information to make the product concrete without becoming difficult to scan. A clear hierarchy let the main value appear early, with supporting sections for people who wanted more detail.</p>
                  <p>I also made a launch video with Remotion and screen recordings. After experimenting with different approaches, I combined typography, transitions, and actual product footage. The story introduced the problem, presented Clause, showed customization and signing, then ended with the product identity.</p>
                  <p>I preferred this to purely decorative animation because I wanted people to see the interface and understand how it worked. Motion is most useful when it explains something, not simply when it makes a page feel more impressive.</p>
                  <p>Alongside the visual work, I set up basic SEO foundations including metadata, a sitemap, robots configuration, and Open Graph assets, and worked on how pages appeared in browser tabs and shared links. A product needs to be discoverable and understandable as well as functional.</p>
                </div>
              </section>

              <section id="branding" aria-labelledby="branding-heading" className="scroll-mt-24">
                <SectionHeading number="09 / SHAPING THE IDENTITY" title="I wanted Clause to feel clear, calm, and credible." id="branding-heading" />
                <div className="space-y-4">
                  <p>Contracts are naturally associated with formal documents, legal language, and administration. I wanted Clause to feel modern enough that creating an agreement felt like a normal part of someone’s workflow, while retaining the credibility the work requires.</p>
                  <p>I leaned toward a restrained visual language. Rather than relying on heavy gradients or decorative illustrations, I wanted the interface and typography to do most of the work. Because the product involves reading and editing documents, it needed to remain comfortable over longer sessions. That meant paying attention to contrast, spacing, hierarchy, and information density.</p>
                </div>
                <DataTable headers={["Element", "Direction"]} rows={[
                  ["Personality", "Professional, calm, approachable"],
                  ["Typography", "Clear, modern sans-serif"],
                  ["Layout", "Structured, spacious, content-first"],
                  ["Color", "Restrained palette with purposeful accents"],
                  ["Components", "Subtle borders and consistent spacing"],
                  ["Motion", "Functional, understated transitions"],
                  ["Document styles", "Distinct presentation without unnecessary complexity"],
                ]} />
                <div className="mt-7 space-y-4">
                  <p>The identity needed to carry across the dashboard, editor, templates, settings, previews, and launch material. Clause has two connected visual contexts: an interface that helps people work efficiently, and a final document that represents them professionally when shared.</p>
                  <p>I kept the presentation minimal so the product could speak for itself. The logo, typography, interface, document styles, and launch materials needed to feel like parts of the same product. For Clause, the goal was consistency rather than decoration.</p>
                </div>
                <figure className="mt-8 grid gap-3 sm:aspect-[4/3] sm:grid-cols-[2fr_3fr] sm:grid-rows-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-muted/30 sm:col-start-1 sm:row-start-1 sm:aspect-auto">
                    <Image
                      src="/clause-branding-1.jpg"
                      alt="Clause emblem on a deep green textured background"
                      fill
                      sizes="(max-width: 640px) calc(100vw - 2.5rem), (max-width: 1024px) 35vw, 380px"
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-muted/30 sm:col-start-1 sm:row-start-2 sm:aspect-auto">
                    <Image
                      src="/clause-branding-2.jpg"
                      alt="Clause browser identity and application icon"
                      fill
                      sizes="(max-width: 640px) calc(100vw - 2.5rem), (max-width: 1024px) 35vw, 380px"
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-muted/30 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:aspect-auto">
                    <Image
                      src="/clause-branding-3.jpg"
                      alt="Clause brand applications across a watch, social profile, logo grid, and apparel"
                      fill
                      sizes="(max-width: 640px) calc(100vw - 2.5rem), (max-width: 1024px) 50vw, 570px"
                      className="object-cover"
                    />
                  </div>
                </figure>
              </section>

              <section id="reflection" aria-labelledby="reflection-heading" className="scroll-mt-24">
                <SectionHeading number="10 / WHAT I LEARNED" title="Launching taught me what building alone couldn’t answer." id="reflection-heading" />
                <div className="space-y-4">
                  <p>Clause took me from an early idea through product decisions, design, development, and launch. I underestimated how much detail a complete contract workflow would need, and I sometimes polished screens longer than the product needed.</p>
                  <p>After launch, Clause didn’t reach the audience I had hoped for. That was difficult, but it showed me that a complete, carefully made product still needs to solve a validated problem and reach the people who have it.</p>
                  <p>If I started again, I would:</p>
                  <ul className="list-disc space-y-2 pl-5 marker:text-foreground/40">
                    <li>Talk with potential users before committing to the full workflow.</li>
                    <li>Test a smaller version of the idea and learn where people get stuck.</li>
                    <li>Build outward from evidence, while treating distribution as part of the product work.</li>
                  </ul>
                  <p>I’m glad I built Clause. It taught me how to carry an idea all the way into a usable product—and why building it well is only one part of making it matter.</p>
                </div>
                <div className="mt-10 border-t border-border/70 pt-6">
                  <a href="https://clause.page" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-foreground underline underline-offset-4">
                    Visit clause.page <span aria-hidden>↗</span>
                  </a>
                </div>
              </section>
            </div>
          </article>
        </div>
      </main>
    </ScrollFadeViewport>
  )
}
