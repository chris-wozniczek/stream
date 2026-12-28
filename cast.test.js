import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courses, Run } from './game.js'
import { enemySkins, foe, friend, otter } from './cast.js'

// Keep the low-resolution art crisp even between keyframes.
function frame(draw, ...args) {
  const marks = []
  const c = {
    save() {},
    restore() {},
    scale(x, y) {
      assert.ok(Math.abs(x) === 1 && y === 1)
    },
    translate(x, y) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y))
      marks.push(['translate', x, y])
    },
    fillRect(...rect) {
      assert.ok(rect.every(Number.isInteger))
      marks.push([this.fillStyle, ...rect])
    },
  }
  draw(c, ...args)
  return marks
}

test('reaction poses and motion stay on the pixel grid without changing the player', () => {
  const p = Object.freeze(new Run().player)
  const neutral = frame(otter, p, 1)
  for (const mood of ['hurt', 'catch', 'cheer']) {
    assert.notDeepEqual(frame(otter, p, 1, false, mood), neutral)
  }
  for (const pose of [{ vx: 156, stride: 4.7 }, { dash: 0.1 }, { squash: 0.08 }, { floor: -1, vy: 280 }]) {
    assert.notDeepEqual(frame(otter, { ...p, ...pose }, 1), neutral)
  }
})

test('every river assigns stable, animated skins to enemies only', () => {
  const seen = new Set()
  courses.forEach((_, level) => {
    const { islands } = new Run(level)
    const skins = enemySkins(islands, level)
    islands.forEach((island, i) => {
      const kind = skins[i]
      if (!['crab', 'bee'].includes(island.feature)) return assert.equal(kind, undefined)
      seen.add(kind)
      assert.notDeepEqual(frame(foe, kind, 0, -50, false), frame(foe, kind, 0.1, -50, false), kind)
      island.gone = true
    })
    assert.deepEqual(enemySkins(islands, level), skins)
  })
  assert.equal(seen.size, 5)
})

test('each resident greets the approaching otter', () => {
  for (const kind of ['frog', 'bird', 'bunny', 'raccoon']) {
    assert.notDeepEqual(frame(friend, kind, 1, -100), frame(friend, kind, 1, -30))
  }
})
