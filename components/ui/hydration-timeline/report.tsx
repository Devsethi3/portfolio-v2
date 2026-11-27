import { HydrationIcon, type IconName } from "./icons"

const panel =
  "rounded-[24em] bg-[#f4f0f8] px-[17em] py-[14em] dark:bg-[#1a171f]"
const fmt = new Intl.NumberFormat("en-US")

function Heading({ icon, children }: { icon: IconName; children: string }) {
  return (
    <div className="flex h-[18em] items-center gap-[9em] text-[#696570] dark:text-[#aaa4b0]">
      <HydrationIcon name={icon} className="size-[16em]" />
      <span className="text-[14em] leading-none font-medium tracking-[.02em] uppercase">
        {children}
      </span>
    </div>
  )
}

function AmountRow({
  label,
  amount,
  color,
}: {
  label: string
  amount: number
  color: string
}) {
  return (
    <div className="flex h-[28em] items-center gap-[8em]">
      <span className={`size-[6em] rounded-full ${color}`} />
      <span className="text-[17em] leading-none font-medium tracking-[.012em]">
        {label}
      </span>
      <span className="ml-auto flex items-baseline gap-[.2em] text-[16em] leading-none text-[#66616e] dark:text-[#b8b2bf]">
        {fmt.format(amount)} ml
      </span>
    </div>
  )
}

export function ReportPanel({ open }: { open: boolean }) {
  return (
    <div
      className={`absolute inset-x-[16em] top-[16em] bottom-[118em] overflow-hidden rounded-[34em] bg-[#fdfbf8] text-[#0c0910] transition-transform duration-[560ms] ease-[linear(0,.14_12%,.42_24%,.67_32%,.83_42%,.94_59%,.98_75%,1)] dark:bg-[#0f0c12] dark:text-[#f3eef6] motion-reduce:transition-none ${open ? "-translate-y-[82em]" : ""}`}
    >
      <div className="absolute inset-x-[17em] top-[562em]">
        <div
          className={`absolute inset-x-0 bottom-[calc(100%+19em)] h-[161em] ${panel}`}
        >
          <Heading icon="bottle">Containers</Heading>
          <div className="relative mt-[12em] h-[100em] w-[50em] overflow-hidden bg-[#e6e4ec] [clip-path:polygon(0_0,100%_0,97%_36%,85%_64%,85%_100%,14%_100%,15%_65%,3%_36%)] dark:bg-[#2a2630]">
            <div className="absolute inset-x-[3%] top-[39%] bottom-[6%] rounded-b-[5em] bg-linear-to-b from-[#167af2] to-[#199cea]" />
          </div>
        </div>
        <div className={panel}>
          <Heading icon="calendar">Daily goal</Heading>
          <div className="mt-[12em] flex h-[49em] -translate-y-[2em] items-baseline gap-[6em] font-semibold">
            <span className="text-[42em] leading-none tracking-[-.01em]">
              3,410
            </span>
            <span className="text-[27em] leading-none font-bold tracking-[-.015em]">
              ml
            </span>
          </div>
          <div className="relative h-[21em] text-[#18131b] dark:text-[#ddd6e2]">
            <div className="-translate-y-[.1em] text-[17em] leading-tight font-medium tracking-[.022em]">
              9% higher than your base goal.
            </div>
          </div>
          <div className="mt-[14em] mb-[5em] grid h-[6em] grid-cols-[3129fr_268fr_14fr] gap-[8em]">
            <i className="min-w-0 rounded-full bg-[#0c0810] dark:bg-[#ded7e4]" />
            <i className="min-w-0 rounded-full bg-[#55bf65]" />
            <i className="min-w-0 rounded-full bg-[#9c9791]" />
          </div>
          <AmountRow
            label="Base goal"
            amount={3129}
            color="bg-[#100c16] dark:bg-[#ded7e4]"
          />
          <AmountRow label="Exercise" amount={268} color="bg-[#55b56e]" />
          <AmountRow label="Caffeine" amount={14} color="bg-[#99968e]" />
        </div>
      </div>
    </div>
  )
}
