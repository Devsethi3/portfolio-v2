export type PondFish = {
  x: number
  y: number
  heading: number
  size: number
  opacity: number
  speed: number
  cruise: number
  tail: number
  alert: number
  targetX: number
  targetY: number
  retarget: number
  angularVelocity: number
  blockedTime: number
  recoveryTime: number
  recoveryHeading: number
  reactedSplash: number
  wakeClock: number
  wake: { x: number; y: number; age: number; strength: number }[]
}

/** Continuous steering in scene coordinates; the cached water mask is authoritative. */
export function createPondSchool(
  isWater: (x: number, y: number) => boolean,
  random = Math.random
) {
  // Build a continuous clearance field once. Testing isolated points on the
  // fish's outline against dithered pixels can admit tiny pockets with no exit.
  const cell = 8,
    columns = 193,
    rows = 129
  const clearance = new Float32Array(columns * rows)
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const water =
        x > 0 &&
        y > 0 &&
        x < columns - 1 &&
        y < rows - 1 &&
        isWater(x * cell, y * cell) &&
        isWater(x * cell - 4, y * cell - 4) &&
        isWater(x * cell + 4, y * cell - 4) &&
        isWater(x * cell - 4, y * cell + 4) &&
        isWater(x * cell + 4, y * cell + 4)
      clearance[y * columns + x] = water ? 2048 : 0
    }
  const diagonal = Math.SQRT2 * cell
  for (let y = 1; y < rows - 1; y++)
    for (let x = 1; x < columns - 1; x++) {
      const i = y * columns + x
      clearance[i] = Math.min(
        clearance[i],
        clearance[i - 1] + cell,
        clearance[i - columns] + cell,
        clearance[i - columns - 1] + diagonal,
        clearance[i - columns + 1] + diagonal
      )
    }
  for (let y = rows - 2; y > 0; y--)
    for (let x = columns - 2; x > 0; x--) {
      const i = y * columns + x
      clearance[i] = Math.min(
        clearance[i],
        clearance[i + 1] + cell,
        clearance[i + columns] + cell,
        clearance[i + columns - 1] + diagonal,
        clearance[i + columns + 1] + diagonal
      )
    }
  const safe = (x: number, y: number, size = 1) => {
    const gx = x / cell,
      gy = y / cell
    const ix = Math.floor(gx),
      iy = Math.floor(gy)
    if (ix < 0 || iy < 0 || ix >= columns - 1 || iy >= rows - 1) return false
    const i = iy * columns + ix,
      tx = gx - ix,
      ty = gy - iy
    const distance =
      (clearance[i] * (1 - tx) + clearance[i + 1] * tx) * (1 - ty) +
      (clearance[i + columns] * (1 - tx) + clearance[i + columns + 1] * tx) * ty
    return distance > 48 * size + cell
  }
  const clearRoute = (
    x: number,
    y: number,
    angle: number,
    distance: number,
    size: number
  ) => {
    for (let step = 0.25; step < distance + 2; step += step < 2 ? 0.25 : 2) {
      const offset = Math.min(step, distance)
      if (
        !safe(x + Math.cos(angle) * offset, y + Math.sin(angle) * offset, size)
      )
        return false
    }
    return true
  }
  // Shared destinations cover the whole accessible pond, never a per-fish orbit.
  const destinations: { x: number; y: number }[] = []
  for (let y = 400; y < 960; y += 32)
    for (let x = 120; x < 1450; x += 32)
      if (safe(x, y)) destinations.push({ x, y })
  const fish: PondFish[] = [
    [788, 792, 0.8],
    [965, 747, 0.8],
    [518, 797, 0.68],
    [1100, 861, 0.72],
  ].map(([x, y, size], i) => {
    const start = safe(x, y, size)
      ? { x, y }
      : destinations
          .filter((p) => safe(p.x, p.y, size))
          .reduce(
            (best, p) =>
              Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y)
                ? p
                : best,
            destinations[0] ?? { x, y }
          )
    return {
      ...start,
      size,
      heading: i % 2 ? 2.8 : -0.35,
      opacity: i < 2 ? 0.94 : 0.72 + i * 0.025,
      speed: 24 + i * 2,
      cruise: 24 + i * 2,
      tail: i * 1.7,
      alert: 0,
      targetX: start.x,
      targetY: start.y,
      retarget: 0,
      angularVelocity: 0,
      blockedTime: 0,
      recoveryTime: 0,
      recoveryHeading: 0,
      reactedSplash: 0,
      wakeClock: i * 0.05,
      wake: [],
    }
  })
  const chooseTarget = (f: PondFish) => {
    for (let attempt = 0; attempt < 24 && destinations.length; attempt++) {
      const p = destinations[Math.floor(random() * destinations.length)]
      if (Math.hypot(p.x - f.x, p.y - f.y) < 220 || !safe(p.x, p.y, f.size))
        continue
      f.targetX = p.x
      f.targetY = p.y
      break
    }
    f.retarget = 12 + random() * 12
  }
  const recover = (f: PondFish, escapeHeading?: number) => {
    let best = -Infinity,
      heading = f.heading + Math.PI,
      clearance = 0
    // Search short as well as long exits. Requiring a full-speed look-ahead
    // was leaving fish with no valid direction in the rounded corners.
    for (let ray = 0; ray < 48; ray++) {
      const angle = (ray * Math.PI) / 24
      let distance = 0
      for (let step = 0.25; step <= 100; step += step < 2 ? 0.25 : 2) {
        if (
          !safe(
            f.x + Math.cos(angle) * step,
            f.y + Math.sin(angle) * step,
            f.size
          )
        )
          break
        distance = step
      }
      const escapePreference =
        escapeHeading === undefined
          ? 0
          : Math.cos(angle - escapeHeading) * 60 * Math.min(1, distance / 60)
      const score =
        distance + Math.cos(angle - f.heading) * 5 + escapePreference
      if (score > best) {
        best = score
        heading = angle
        clearance = distance
      }
    }
    f.recoveryHeading = heading
    f.recoveryTime = 3.6
    f.blockedTime = 0
    f.targetX = f.x + Math.cos(heading) * Math.max(8, clearance * 0.8)
    f.targetY = f.y + Math.sin(heading) * Math.max(8, clearance * 0.8)
    f.retarget = 4
  }
  let last = 0
  let splashId = 0
  const disturbances: { x: number; y: number; time: number; id: number }[] = []
  return {
    fish,
    startle(x: number, y: number) {
      // A splash sends a local disturbance, never a new position or reversed heading.
      if (disturbances.length >= 8) disturbances.shift()
      disturbances.push({ x, y, time: last, id: ++splashId })
      for (const f of fish) {
        const distance = Math.hypot(f.x - x, f.y - y)
        if (distance < 340)
          f.alert = Math.max(f.alert, 1.8 * (1 - distance / 340))
      }
    },
    update(t: number) {
      const elapsed = Math.max(0, Math.min(0.12, t - last))
      last = t
      if (!elapsed) return
      while (disturbances.length && t - disturbances[0].time > 3.5)
        disturbances.shift()
      const steps = Math.ceil(elapsed * 60)
      const dt = elapsed / steps
      for (let tick = 0; tick < steps; tick++) {
        for (const f of fish) {
          f.alert = Math.max(0, f.alert - dt)
          f.retarget -= dt
          f.recoveryTime = Math.max(0, f.recoveryTime - dt)
          if (
            f.recoveryTime === 0 &&
            (f.retarget <= 0 ||
              Math.hypot(f.targetX - f.x, f.targetY - f.y) < 35)
          )
            chooseTarget(f)
          let boost = Math.min(1, f.alert)
          let aimX = f.targetX - f.x,
            aimY = f.targetY - f.y
          const targetDistance = Math.max(1, Math.hypot(aimX, aimY))
          aimX /= targetDistance
          aimY /= targetDistance
          let pressure = 0
          let arrivedSplash = f.reactedSplash
          let fleeX = 0,
            fleeY = 0
          const forwardX = Math.cos(f.heading),
            forwardY = Math.sin(f.heading)
          for (const splash of disturbances) {
            const dx = f.x - splash.x,
              dy = f.y - splash.y
            const distance = Math.max(1, Math.hypot(dx, dy))
            const age = t - splash.time - 0.04 - distance / 1200
            if (age <= 0 || age > 2.8 || distance > 340) continue
            const force =
              (1 - distance / 340) *
              (1 - Math.exp(-age * 20)) *
              Math.exp(-age * 0.9)
            pressure = Math.max(pressure, force)
            if (force > 0.03) arrivedSplash = Math.max(arrivedSplash, splash.id)
            const side = forwardX * dy - forwardY * dx >= 0 ? 1 : -1
            // A lateral escape component preserves momentum when the splash
            // lands directly ahead, producing a curved turn rather than a flip.
            fleeX += force * ((dx / distance) * 1.8 - forwardY * side * 1.3)
            fleeY += force * ((dy / distance) * 1.8 + forwardX * side * 1.3)
          }
          f.alert += (pressure * 3.8 - f.alert) * (1 - Math.exp(-dt * 5))
          boost = Math.min(1, f.alert)
          aimX = aimX * (1 - boost * 0.75) + forwardX * boost * 0.9 + fleeX * 3
          aimY = aimY * (1 - boost * 0.75) + forwardY * boost * 0.9 + fleeY * 3
          // Gentle personal space keeps fish from passing through each other.
          for (const other of fish) {
            if (other === f) continue
            const dx = f.x - other.x,
              dy = f.y - other.y
            const distance = Math.hypot(dx, dy)
            if (distance > 0 && distance < 85) {
              const separation = (1 - distance / 85) * 1.4
              aimX += (dx / distance) * separation
              aimY += (dy / distance) * separation
            }
          }
          const desired = Math.atan2(aimY, aimX)
          const turnDemand = Math.abs(
            Math.atan2(
              Math.sin(desired - f.heading),
              Math.cos(desired - f.heading)
            )
          )
          const glide = 0.94 + Math.sin(t * 0.8 + f.size * 9) * 0.06
          let wantedSpeed =
            (f.cruise * glide + boost * 110) *
            (1 - Math.min(1, turnDemand / Math.PI) * 0.48)
          // Allow room for the turning arc, including a startled fish's
          // momentum. A clear target ray alone says nothing about its heading.
          const lookAhead = 36 + f.speed * 0.8
          let aim = desired,
            found = false
          // Steer around islands and shore instead of reversing on a fixed track.
          for (const offset of [
            0,
            0.4,
            -0.4,
            0.85,
            -0.85,
            1.4,
            -1.4,
            2.1,
            -2.1,
            Math.PI,
          ]) {
            const angle = desired + offset
            if (clearRoute(f.x, f.y, angle, lookAhead, f.size)) {
              aim = angle
              found = true
              break
            }
          }
          if (
            (!found ||
              f.blockedTime > 0.15 ||
              !clearRoute(f.x, f.y, f.heading, lookAhead, f.size)) &&
            f.recoveryTime === 0
          ) {
            recover(f, boost > 0.05 ? desired : undefined)
          }
          if (
            f.recoveryTime > 0 &&
            f.blockedTime > 0.2 &&
            !clearRoute(f.x, f.y, f.recoveryHeading, 8, f.size)
          )
            recover(f, boost > 0.05 ? desired : undefined)
          // A fresh pressure wave can redirect an existing shore escape.
          // Choose once per splash so its safe heading does not jitter each frame.
          if (f.recoveryTime > 0 && arrivedSplash > f.reactedSplash)
            recover(f, desired)
          f.reactedSplash = arrivedSplash
          if (f.recoveryTime > 0) {
            // Hold the exit direction while turning: no alternating left/right
            // decisions, stopped animation, teleport, or instant reversal.
            aim = f.recoveryHeading
            const alignment = Math.max(0, Math.cos(aim - f.heading))
            wantedSpeed =
              f.cruise * (0.15 + alignment * 0.7) + boost * 85 * alignment
          }
          // Apply acceleration once: recovery braking previously cancelled
          // much of the splash impulse, even when the exit was open water.
          f.speed +=
            (wantedSpeed - f.speed) *
            (1 - Math.exp(-dt * (f.recoveryTime > 0 ? 7 : boost ? 5 : 2)))
          const turn = Math.atan2(
            Math.sin(aim - f.heading),
            Math.cos(aim - f.heading)
          )
          const maxTurn = Math.max(
            f.recoveryTime > 0 ? 1.8 : 0,
            1.15 + boost * 1.45
          )
          const wantedTurn = Math.max(-maxTurn, Math.min(maxTurn, turn * 2.5))
          f.angularVelocity +=
            (wantedTurn - f.angularVelocity) * (1 - Math.exp(-dt * 4.5))
          f.heading += f.angularVelocity * dt
          const step = f.speed * dt
          const nx = f.x + Math.cos(f.heading) * step
          const ny = f.y + Math.sin(f.heading) * step
          if (clearRoute(f.x, f.y, f.heading, step, f.size)) {
            f.x = nx
            f.y = ny
            f.blockedTime = Math.max(0, f.blockedTime - dt * 2)
          } else f.blockedTime += dt
          f.tail += dt * (5.2 + f.speed * 0.09)
          for (const wake of f.wake) wake.age += dt
          while (f.wake.length && f.wake[0].age > 0.8) f.wake.shift()
          f.wakeClock += dt
          if (f.wakeClock > 0.17 && f.speed > 12) {
            f.wakeClock = 0
            const x = f.x - Math.cos(f.heading) * 42 * f.size
            const y = f.y - Math.sin(f.heading) * 42 * f.size
            if (isWater(x, y))
              f.wake.push({ x, y, age: 0, strength: Math.min(1, f.speed / 65) })
          }
        }
      }
    },
  }
}
