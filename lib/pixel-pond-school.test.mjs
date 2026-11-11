import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import ts from "typescript"

const { outputText } = ts.transpileModule(
  readFileSync(new URL("./pixel-pond-school.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext } }
)
const { createPondSchool } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
)
const random = () => {
  let seed = 42
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32
}
const pond = (x, y) => {
  const radius = ((x - 768) / 710) ** 2 + ((y - 655) / 340) ** 2
  if (radius >= 1) return false
  // Ragged pixel shoreline and two islands, including a concave inlet.
  if (radius > 0.85 && (Math.floor(x) * 13 + Math.floor(y) * 7) % 19 < 4)
    return false
  return (
    !(x > 340 && x < 780 && y > 390 && y < 680) &&
    !(x > 1070 && x < 1350 && y > 550 && y < 710)
  )
}

test("four fish keep roaming a dithered shoreline with islands and repeated splashes", () => {
  const school = createPondSchool(pond, random())
  assert.equal(school.fish.length, 4)
  const travel = school.fish.map(() => 0)
  const still = school.fish.map(() => 0)
  let longestPause = 0
  for (let frame = 1; frame <= 60 * 180; frame++) {
    const before = school.fish.map((f) => ({
      x: f.x,
      y: f.y,
      heading: f.heading,
    }))
    if (frame % 360 === 0) {
      const f = school.fish[(frame / 360) % 4]
      school.startle(f.x - 35, f.y - 20)
    }
    school.update(frame / 60)
    school.fish.forEach((f, i) => {
      assert.ok(pond(f.x, f.y), "fish stays in water")
      const distance = Math.hypot(f.x - before[i].x, f.y - before[i].y)
      assert.ok(distance < 3, "no position jumps")
      assert.ok(Math.abs(f.heading - before[i].heading) < 0.05, "smooth turns")
      travel[i] += distance
      still[i] = distance < 0.01 ? still[i] + 1 / 60 : 0
      longestPause = Math.max(longestPause, still[i])
    })
  }
  assert.ok(longestPause < 3, `longest blocked interval: ${longestPause}s`)
  travel.forEach((distance) =>
    assert.ok(distance > 1000, `travel: ${distance}`)
  )
})

test("fish facing a corner turn out without resetting their position or heading", () => {
  for (const fps of [30, 60, 120]) {
    const water = (x, y) => x > 150 && x < 1400 && y > 400 && y < 960
    const school = createPondSchool(water, random())
    const f = school.fish[0]
    Object.assign(f, {
      x: 1344,
      y: 904,
      heading: Math.PI / 4,
      targetX: 1450,
      targetY: 1000,
      retarget: 20,
      speed: 120,
    })
    const start = { x: f.x, y: f.y, heading: f.heading }
    school.startle(f.x - 40, f.y - 40)
    assert.equal(f.heading, start.heading)
    assert.equal(f.x, start.x)
    for (let frame = 1; frame <= fps * 10; frame++) {
      school.update(frame / fps)
      assert.ok(water(f.x, f.y))
    }
    assert.ok(
      Math.hypot(f.x - start.x, f.y - start.y) > 75,
      `fish must leave corner at ${fps}fps`
    )
  }
})

test("nearby splashes still change a fish's path and speed during shoreline recovery", () => {
  for (const fps of [30, 60, 120]) {
    for (const offset of [
      [-55, 15],
      [35, 20],
      [0, 0],
    ]) {
      const water = (x, y) => x > 150 && x < 1400 && y > 400 && y < 960
      const calm = createPondSchool(water, random())
      const startled = createPondSchool(water, random())
      for (const school of [calm, startled]) {
        Object.assign(school.fish[0], {
          x: 1320,
          y: 880,
          heading: Math.PI,
          speed: 20,
          recoveryHeading: Math.PI,
          recoveryTime: 3.3,
          targetX: 1240,
          targetY: 880,
          retarget: 4,
        })
      }
      const f = startled.fish[0]
      startled.startle(f.x + offset[0], f.y + offset[1])
      assert.equal(f.heading, Math.PI, "a click does not snap the heading")
      let peakSpeed = 0,
        difference = 0,
        turnDifference = 0
      for (let frame = 1; frame <= fps * 2; frame++) {
        calm.update(frame / fps)
        startled.update(frame / fps)
        peakSpeed = Math.max(peakSpeed, f.speed)
        difference = Math.max(
          difference,
          Math.hypot(f.x - calm.fish[0].x, f.y - calm.fish[0].y)
        )
        turnDifference = Math.max(
          turnDifference,
          Math.abs(
            Math.atan2(
              Math.sin(f.heading - calm.fish[0].heading),
              Math.cos(f.heading - calm.fish[0].heading)
            )
          )
        )
        assert.ok(water(f.x, f.y), "escape stays inside the pond")
      }
      assert.ok(
        peakSpeed > f.cruise * 1.8,
        `visible escape burst: ${peakSpeed}`
      )
      assert.ok(
        difference > 25,
        `splash changes recovery trajectory: ${difference}`
      )
      if (offset[0] === -55)
        assert.ok(
          turnDifference > 0.2,
          `escape direction responds to splash: ${turnDifference}`
        )
    }
  }
})
