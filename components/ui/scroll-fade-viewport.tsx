"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react"

import { cn } from "@/lib/utils"

const ScrollFadeViewportContext =
  createContext<RefObject<HTMLDivElement | null> | null>(null)

type BackLinkTransitionContextValue = {
  backLinkVisible: boolean
  setBackLinkVisible: (visible: boolean) => void
}

const BackLinkTransitionContext =
  createContext<BackLinkTransitionContextValue | null>(null)

export function useScrollFadeViewport() {
  return useContext(ScrollFadeViewportContext)
}

export function useBackLinkTransition() {
  return useContext(BackLinkTransitionContext)
}

export function ScrollFadeViewport({
  className,
  children,
  mobileFade = true,
  ...props
}: ComponentProps<"div"> & { mobileFade?: boolean }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [backLinkVisible, setBackLinkVisibleState] = useState(true)
  const setBackLinkVisible = useCallback((visible: boolean) => {
    setBackLinkVisibleState((current) =>
      current === visible ? current : visible
    )
  }, [])
  const backLinkTransition = useMemo(
    () => ({ backLinkVisible, setBackLinkVisible }),
    [backLinkVisible, setBackLinkVisible]
  )

  return (
    <ScrollFadeViewportContext value={viewportRef}>
      <BackLinkTransitionContext value={backLinkTransition}>
        <div
          ref={viewportRef}
          className={cn(
            "h-dvh overflow-y-auto overscroll-y-contain [--scroll-fade-size:4rem]",
            mobileFade ? "scroll-fade-y" : "sm:scroll-fade-y",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </BackLinkTransitionContext>
    </ScrollFadeViewportContext>
  )
}
