import { describe, expect, it } from 'vitest'
import { burstSize, createBurst, currentStreak, gravityFor, isGone, stepParticle } from './streakBurst'

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('streak burst', () => {
  it('counts the right answers in a row at the end', () => {
    const r = (correct: boolean) => ({ correct })
    expect(currentStreak([])).toBe(0)
    expect(currentStreak([r(true), r(false), r(true), r(true)])).toBe(2)
    expect(currentStreak([r(true), r(true), r(false)])).toBe(0)
  })

  it('throws nothing for a single right answer, then more emojis for every answer in a row, with no cap', () => {
    expect(burstSize(0)).toBe(0)
    expect(burstSize(1)).toBe(0)
    for (let streak = 2; streak < 60; streak++) {
      expect(burstSize(streak + 1)).toBeGreaterThan(burstSize(streak))
    }
    expect(createBurst(100, { width: 400, height: 800 }, seeded(1))).toHaveLength(burstSize(100))
  })

  it('throws emojis up from the bottom and inwards from both sides, and gravity brings them back down', () => {
    const viewport = { width: 390, height: 844 }
    const gravity = gravityFor(viewport)
    const particles = createBurst(12, viewport, seeded(42))
    const sides = new Set<string>()

    for (const p of particles) {
      expect(p.vy).toBeLessThan(0)
      if (p.y > viewport.height) sides.add('bottom')
      else if (p.x < 0) {
        sides.add('left')
        expect(p.vx).toBeGreaterThan(0)
      } else {
        expect(p.x).toBeGreaterThan(viewport.width)
        expect(p.vx).toBeLessThan(0)
        sides.add('right')
      }

      let highest = p.y
      let time = 0
      while (!isGone(p, viewport) && time < 10) {
        stepParticle(p, 1 / 60, gravity)
        highest = Math.min(highest, p.y)
        time += 1 / 60
      }
      expect(highest).toBeLessThan(viewport.height * 0.7)
      expect(highest).toBeGreaterThan(-p.size)
      expect(time).toBeLessThan(10)
    }
    expect(sides).toEqual(new Set(['bottom', 'left', 'right']))
  })
})
