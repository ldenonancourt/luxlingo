import type { Rng } from './random'

/** An emoji thrown on screen; positions in CSS pixels, speeds per second. */
export interface Particle {
  emoji: string
  size: number
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  spin: number
  /** Seconds to wait before the emoji is thrown */
  delay: number
}

export interface Viewport {
  width: number
  height: number
}

const BASE = ['🎉', '⭐', '✨', '👏', '👍', '😄']
const HOT = ['🔥', '💪', '🥳', '🌟', '🎊']
const LEGEND = ['🏆', '💯', '🚀', '👑', '🇱🇺']

/** Number of right answers in a row at the end of the results. */
export function currentStreak(results: readonly { correct: boolean }[]): number {
  let streak = 0
  for (let i = results.length - 1; i >= 0 && results[i].correct; i--) streak++
  return streak
}

/** Emojis thrown for a streak: none for a single right answer, then 4 more per answer, with no cap. */
export function burstSize(streak: number): number {
  return streak < 2 ? 0 : 4 * (streak - 1)
}

/** Longer streaks unlock more emojis. */
export function emojiPool(streak: number): string[] {
  if (streak >= 10) return [...BASE, ...HOT, ...LEGEND]
  if (streak >= 5) return [...BASE, ...HOT]
  return BASE
}

/** Gravity scaled to the screen, so a throw looks the same on a phone and on a large monitor. */
export const gravityFor = (viewport: Viewport) => viewport.height * 1.8

/** Emojis thrown in turn from the bottom, the left and the right of the screen, flying up then falling back. */
export function createBurst(streak: number, viewport: Viewport, rng: Rng = Math.random): Particle[] {
  const { width, height } = viewport
  const gravity = gravityFor(viewport)
  const pool = emojiPool(streak)
  const count = burstSize(streak)
  // Big bursts are spread over up to 1.5 s so they flow rather than pop all at once
  const spread = Math.min(1.5, count * 0.012)

  return Array.from({ length: count }, (_, i) => {
    const size = 28 + rng() * 22
    const from = i % 3
    let x: number
    let y: number
    let rise: number
    if (from === 0) {
      x = width * (0.1 + rng() * 0.8)
      y = height + size
      rise = height * (0.4 + rng() * 0.5)
    } else {
      x = from === 1 ? -size : width + size
      y = height * (0.5 + rng() * 0.45)
      rise = y * (0.35 + rng() * 0.55)
    }
    // Launch speed needed to climb `rise` pixels before gravity brings the emoji back down
    const vy = -Math.sqrt(2 * gravity * rise)
    const timeToTop = -vy / gravity
    const vx =
      from === 0
        ? (rng() - 0.5) * width * 0.4
        : (from === 1 ? 1 : -1) * (width * (0.15 + rng() * 0.3)) / timeToTop
    return {
      emoji: pool[Math.floor(rng() * pool.length)],
      size,
      x,
      y,
      vx,
      vy,
      angle: (rng() - 0.5) * 0.6,
      spin: (rng() - 0.5) * 6,
      delay: rng() * spread,
    }
  })
}

/** Moves a thrown emoji forward by `dt` seconds. */
export function stepParticle(particle: Particle, dt: number, gravity: number): void {
  particle.vy += gravity * dt
  particle.x += particle.vx * dt
  particle.y += particle.vy * dt
  particle.angle += particle.spin * dt
}

/** True once the emoji has fallen below the screen. */
export const isGone = (particle: Particle, viewport: Viewport) =>
  particle.vy > 0 && particle.y - particle.size > viewport.height

// ---------- Animation (browser only) ----------

const SPRITE_SIZE = 128
const sprites = new Map<string, HTMLCanvasElement>()
let canvas: HTMLCanvasElement | null = null
let particles: { particle: Particle; gravity: number }[] = []
let frame = 0
let last = 0

/** Emojis drawn once on a small canvas: drawing images is much faster than text when hundreds fly. */
function sprite(emoji: string): HTMLCanvasElement {
  let image = sprites.get(emoji)
  if (!image) {
    image = document.createElement('canvas')
    image.width = image.height = SPRITE_SIZE
    const ctx = image.getContext('2d')
    if (ctx) {
      ctx.font = `${SPRITE_SIZE * 0.8}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(emoji, SPRITE_SIZE / 2, SPRITE_SIZE / 2 + SPRITE_SIZE * 0.05)
    }
    sprites.set(emoji, image)
  }
  return image
}

function tick(now: number) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const dt = Math.min((now - last) / 1000, 1 / 30)
  last = now
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const ratio = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(viewport.width * ratio) || canvas.height !== Math.round(viewport.height * ratio)) {
    canvas.width = Math.round(viewport.width * ratio)
    canvas.height = Math.round(viewport.height * ratio)
  }
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx?.clearRect(0, 0, viewport.width, viewport.height)

  for (const { particle, gravity } of particles) {
    if (particle.delay > 0) {
      particle.delay -= dt
      continue
    }
    stepParticle(particle, dt, gravity)
    if (!ctx) continue
    ctx.save()
    ctx.translate(particle.x, particle.y)
    ctx.rotate(particle.angle)
    ctx.drawImage(sprite(particle.emoji), -particle.size / 2, -particle.size / 2, particle.size, particle.size)
    ctx.restore()
  }
  particles = particles.filter(({ particle }) => particle.delay > 0 || !isGone(particle, viewport))

  if (particles.length > 0) {
    frame = requestAnimationFrame(tick)
  } else {
    canvas.remove()
    canvas = null
    frame = 0
  }
}

/** Throws emojis across the screen to reward a streak of right answers (from 2 in a row). */
export function celebrateStreak(streak: number): void {
  if (burstSize(streak) === 0) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const gravity = gravityFor(viewport)
  particles.push(...createBurst(streak, viewport).map((particle) => ({ particle, gravity })))
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.className = 'emoji-burst'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.append(canvas)
  }
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
}
