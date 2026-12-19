// Distances in card widths, positive Y down. The last link is rigid, from
// the swivel to the centre of mass. The lighter links form the fabric.
export const HEIGHT = 1.48
export const SWIVEL = HEIGHT / 2 + 0.18
const LINKS = 8
const DT = 1 / 120
const GRAVITY = 22
const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))

function particle(x, y, weight) {
  return { x, y, px: x, py: y, weight }
}

function constrain(a, b, distance) {
  const x = b.x - a.x
  const y = b.y - a.y
  const scale = (1 - distance / (Math.hypot(x, y) || 1)) / (a.weight + b.weight)
  a.x += x * scale * a.weight
  a.y += y * scale * a.weight
  b.x -= x * scale * b.weight
  b.y -= y * scale * b.weight
}

export function createRig(reduced) {
  let length, halfWidth, rest, time = 0, accumulator = 0
  let grab = null, lift = 0, extension = 0
  let spin = 0, tiltSpeed = 0, facing = 0
  const chain = Array.from({ length: LINKS + 1 }, (_, i) => particle(0, 0, i ? 14 : 0))
  const anchor = chain[0]
  const tip = chain[LINKS]
  const card = particle(0, 0, 1)
  const strap = chain.map(() => ({ x: 0, y: 0 }))
  const pose = { card, chain: strap, yaw: 0, pitch: 0, roll: 0 }
  const offscreen = () => rest + HEIGHT / 2 + 0.16

  function resize(width, height) {
    const scale = Math.min(width * 0.71, height * 0.39, 430)
    halfWidth = width / (2 * scale)
    rest = height * 0.505 / scale
    length = rest - SWIVEL + 0.12
    Object.assign(pose, { width, height, scale })
    const drop = !reduced && !time ? offscreen() : 0
    for (const [i, node] of chain.entries()) {
      const u = i / LINKS
      Object.assign(node, particle(drop ? -0.24 * u : 0, length * u - drop - 0.12, node.weight))
    }
    Object.assign(card, particle(drop ? -0.38 : 0, rest - drop, 1))
    if (drop) {
      card.px -= 1.24 * DT
      pose.yaw = -0.56
      pose.pitch = 0.18
    } else if (time) time = Math.max(time, 1)
    grab = null
    shapeStrap()
  }

  function shapeStrap() {
    // Filter out bends tighter than the ribbon's width when slack. Both
    // endpoints stay on their joints; excess fabric bows out in depth.
    let slack = 0
    for (let i = 0; i <= LINKS; i++) {
      const u = i / LINKS
      const node = chain[i]
      const left = chain[Math.max(0, i - 1)]
      const right = chain[Math.min(LINKS, i + 1)]
      const x = tip.x * u
      const y = anchor.y + (tip.y - anchor.y) * u
      slack += Math.hypot(node.x - left.x, node.y - left.y)
      const bend = Math.sin(Math.PI * u)
      strap[i].x = x + ((left.x + node.x * 2 + right.x) / 4 - x) * bend
      strap[i].y = y + (node.y - y) * 0.18 * bend
    }
    pose.slack = Math.max(0, slack - Math.hypot(tip.x, tip.y - anchor.y))
  }

  function step() {
    time += DT
    // Feed the strap out in free fall. Arrest the buckle with a short
    // damped rebound when the strap runs out.
    const hit = Math.sqrt(2 * offscreen() / GRAVITY)
    const t = time - hit
    const drop = t < 0 ? GRAVITY * time * time / 2 - offscreen()
      : hit * GRAVITY * Math.exp(-15 * t) * Math.sin(26 * t) / 26
    anchor.y = drop - 0.12 - lift * (offscreen() + 0.48)

    for (let i = 1; i <= LINKS + 1; i++) {
      const node = i > LINKS ? card : chain[i]
      const damping = node === card ? 0.988 : 0.979
      let vx = (node.x - node.px) * damping
      let vy = (node.y - node.py) * damping
      if (node === card && grab) {
        vx += ((grab.x - node.x) * 920 * DT - vx * 45) * DT
        vy += ((grab.y - node.y) * 920 * DT - vy * 45) * DT
        vx = clamp(vx, 8 * DT)
        vy = clamp(vy, 8 * DT)
      }
      node.px = node.x
      node.py = node.y
      node.x += vx
      node.y += vy + GRAVITY * DT * DT
    }

    // Allow some give when pulled down. Leave slack in the upper links
    // when pushing up, keeping the metal joint away from the card face.
    const reach = grab ? Math.hypot(grab.x, grab.y + 0.12) - rest - 0.12 : 0
    extension += (Math.min(0.26, Math.max(0, reach)) - extension) * 0.16
    for (let pass = 0; pass < 12; pass++) {
      for (let i = 1; i <= LINKS; i++) constrain(chain[i - 1], chain[i], (length + extension) / LINKS)
      tip.y = Math.min(tip.y, card.y - SWIVEL * 0.55)
      constrain(tip, card, SWIVEL)
      card.x = clamp(card.x, halfWidth - 0.28)
    }
    pose.roll = Math.atan2(tip.x - card.x, card.y - tip.y)
    const vx = (card.x - card.px) / DT
    const vy = (card.y - card.py) / DT
    const turn = grab ? grab.twist : clamp(-vx * 0.15, 0.55)
    spin += (45 * (facing + turn - pose.yaw) - 8.8 * spin) * DT
    pose.yaw += spin * DT
    tiltSpeed += (60 * (clamp(vy * 0.05, 0.28) - pose.pitch) - 8 * tiltSpeed) * DT
    pose.pitch += tiltSpeed * DT
  }

  function flip() {
    facing = facing ? 0 : Math.PI
    if (reduced) pose.yaw = facing
  }

  return {
    pose, resize, flip,
    advance(seconds) {
      if (reduced) return false
      accumulator += Math.min(0.1, seconds)
      while (accumulator >= DT) {
        step()
        accumulator -= DT
      }
      shapeStrap()
      return grab || lift || time < 1 || Math.abs(card.x) + Math.abs(card.px - card.x) / DT
        + Math.abs(card.py - card.y) / DT + Math.abs(pose.roll)
        + Math.abs(facing - pose.yaw) + Math.abs(spin) + Math.abs(pose.pitch) > 0.003
    },
    pull(distance) {
      grab = null
      lift = distance
    },
    grab() {
      if (!reduced) grab = { x: card.x, y: card.y, twist: 0 }
    },
    move(dx, dy) {
      if (!grab) return
      grab.x = clamp(grab.x + dx, Math.min(halfWidth - 0.27, rest * 0.95))
      grab.y = Math.max(0.64, Math.min(rest + 0.36, grab.y + dy))
      grab.twist = clamp(grab.x * 0.68 + dx * 2, 1.05)
    },
    release() {
      grab = null
    },
    nudge(x, y) {
      if (reduced) return
      card.px -= x * DT * 3
      card.py -= y * DT * 3
    },
  }
}
