import { drawPondScene, WIDTH, HEIGHT } from "./pixel-pond-art"
import { loadPondReference } from "./pixel-pond-details"

type RenderedPond = {
  image: ImageBitmap | HTMLCanvasElement
  duration: number
  renderer: "worker" | "cooperative"
}

// Share one immutable bitmap across Strict Mode effects and remounts (6 MB).
let scene: Promise<RenderedPond> | undefined

async function cooperativeRender(): Promise<RenderedPond> {
  const started = performance.now()
  const image = document.createElement("canvas")
  image.width = WIDTH
  image.height = HEIGHT
  const ctx = image.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("Canvas 2D is unavailable")
  const reference = await loadPondReference()
  try {
    for (const step of drawPondScene(ctx, reference)) {
      void step
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    }
  } finally {
    reference?.close()
  }
  return {
    image,
    duration: performance.now() - started,
    renderer: "cooperative",
  }
}

function render(): Promise<RenderedPond> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
    return cooperativeRender()
  return new Promise<RenderedPond>((resolve, reject) => {
    const worker = new Worker(
      new URL("./pixel-pond.worker.ts", import.meta.url),
      { type: "module" }
    )
    const finish = () => {
      clearTimeout(timeout)
      worker.terminate()
    }
    const timeout = setTimeout(() => {
      finish()
      reject(new Error("Pond worker timed out"))
    }, 15000)
    worker.onmessage = ({
      data,
    }: MessageEvent<{
      bitmap?: ImageBitmap
      duration: number
      error?: string
    }>) => {
      finish()
      if (data.error || !data.bitmap)
        reject(new Error(data.error || "No pond bitmap returned"))
      else
        resolve({
          image: data.bitmap,
          duration: data.duration,
          renderer: "worker",
        })
    }
    worker.onerror = (event) => {
      event.preventDefault()
      finish()
      reject(new Error(event.message))
    }
    worker.postMessage(null)
  }).catch(() => cooperativeRender())
}

export function loadPondScene() {
  return (scene ??= render().catch((error) => {
    scene = undefined
    throw error
  }))
}
