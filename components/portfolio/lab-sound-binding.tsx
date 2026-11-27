"use client"

import { useEffect } from "react"
import { bind, setEnabled, unlock } from "cuelume"
import { isSoundMuted, subscribeSoundMuted } from "@/lib/sound"

export function LabSoundBinding() {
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

  return null
}
