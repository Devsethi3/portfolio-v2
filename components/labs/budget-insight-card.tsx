"use client"

import { ChevronRight, Martini, Send, X } from "lucide-react"
import { useRef, useState } from "react"
import { ParticleInput } from "@/components/particle-input"
import styles from "./budget-insight-card.module.css"

export function BudgetInsightCard() {
  const [insight, setInsight] = useState<"summary" | "details" | "hidden">("summary")
  const [message, setMessage] = useState("")
  const input = useRef<HTMLInputElement>(null)

  return (
    <section className={styles.scene} aria-label="Budget assistant demo">
      <div className={styles.panel}>
        <div className={styles.tiles} aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => <i key={index} />)}
        </div>
        <div className={styles.bot} aria-hidden="true"><i /><i /></div>
        <div className={styles.controls}>
          <div aria-live="polite">
            {insight !== "hidden" && (
              <div className={styles.insight}>
                <span className={styles.badge}><Martini size={17} /></span>
                <div>
                  <strong>{message ? "Budget note" : "Food & Drinks +18%"}</strong>
                  <p>{message || (insight === "details" ? "For every $100 last week, you spent $118 this week." : "Spent 18% more on food this weeks.")}</p>
                  {!message && (
                    <button type="button" aria-expanded={insight === "details"} onClick={() => setInsight(insight === "summary" ? "details" : "summary")}>
                      {insight === "summary" ? "View Details" : "Hide Details"} <ChevronRight size={13} />
                    </button>
                  )}
                </div>
                <button type="button" className={styles.dismiss} aria-label="Dismiss insight" onClick={() => { setInsight("hidden"); input.current?.focus() }}><X size={13} /></button>
              </div>
            )}
          </div>
          <form className={styles.composer} onSubmit={(event) => {
            event.preventDefault()
            const note = input.current?.value.trim()
            if (!note) return
            setMessage(note)
            setInsight("summary")
            event.currentTarget.reset()
            input.current?.focus()
          }}>
            <ParticleInput ref={input} name="message" aria-label="Budget message" placeholder="Can we discuss the budget trim?" maxLength={180} autoComplete="off"
              className="h-9 min-w-0 flex-1 border-0 bg-transparent text-[11px] text-[#eef8ff] shadow-none [--foreground:#eff8ff] [--particle-inset-y:4px] [--warning:#ffe59f] [&_input]:py-1 [&_input]:placeholder:text-[#e2f1ff] [&>div]:left-2 [&_input]:px-2" />
            <button type="submit" className={styles.send} aria-label="Send budget message"><Send size={16} strokeWidth={1.7} /></button>
          </form>
        </div>
      </div>
    </section>
  )
}
