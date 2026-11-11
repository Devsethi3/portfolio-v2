import { WIDTH, HEIGHT, drawPondScene } from "./pixel-pond-art"
import { loadPondReference } from "./pixel-pond-details"

// This worker lives only until the single static scene has been generated.
self.onmessage = async () => {
  const reference = await loadPondReference()
  try {
    const started = performance.now()
    const canvas = new OffscreenCanvas(WIDTH, HEIGHT)
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) throw new Error("Could not create the pond drawing context")
    const steps = drawPondScene(ctx, reference)
    while (!steps.next().done) {
      /* Finish off the UI thread. */
    }
    const bitmap = canvas.transferToImageBitmap()
    self.postMessage(
      { bitmap, duration: performance.now() - started },
      { transfer: [bitmap] }
    )
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : "Scene rendering failed",
    })
  } finally {
    reference?.close()
  }
}
