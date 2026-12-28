import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Run, enemy } from './game.js'

function setup(feature) {
  const events = []
  const run = new Run(0, (type) => events.push(type))
  run.state = 'playing'
  run.fish = []
  run.islands = [{ x: 24, w: 100, mid: 74, y: 180, base: 180, feature }]
  run.spawn(74, 0)
  function advance(ticks, dir = 0, held = true) {
    for (let i = 0; i < ticks; i++) run.tick(dir, held)
  }
  return { run, p: run.player, events, advance }
}

test('coyote jump keeps one air jump; a late recovery uses it immediately', () => {
  for (const delay of [8, 16]) {
    const { run, p, advance, events } = setup()
    p.x = 132
    p.vx = 156
    advance(delay, 1)
    assert.equal(p.floor, -1)
    run.jump()
    advance(1)
    assert.deepEqual(events, [delay === 8 ? 'jump' : 'double'])
    assert.equal(p.airJump, delay === 8)
    run.jump()
    advance(1)
    run.jump()
    advance(1)
    assert.equal(events.filter((e) => e === 'double').length, 1)
  }
})

test('a press just before landing queues a ground jump with or without an air jump left', () => {
  for (const airJump of [true, false]) {
    const { run, p, advance, events } = setup()
    Object.assign(p, { y: 170, vy: 200, floor: -1, coyote: 0, airJump })
    run.jump()
    advance(8)
    assert.deepEqual(events, ['land', 'jump'])
    assert.ok(p.vy < -260)
    assert.equal(p.airJump, true)
    run.jump()
    advance(1)
    assert.equal(events.at(-1), 'double')
  }
})

test('the last pixel of foot contact buffers a jump, but open water never does', () => {
  for (const x of [132, 133]) {
    const { run, p, advance, events } = setup()
    Object.assign(p, { x, y: 179, vy: 200, floor: -1, coyote: 0 })
    run.jump()
    advance(2)
    assert.deepEqual(events, x === 132 ? ['land', 'jump'] : ['double'])
  }
})

test('moving across the edge uses the foot position on the landing tick', () => {
  for (const dir of [-1, 1]) {
    const { run, p, advance, events } = setup()
    const x = dir === -1 ? 133 : 132
    Object.assign(p, { x, vx: dir * 156, y: 179, vy: 200, floor: -1, coyote: 0 })
    run.jump()
    advance(1, dir)
    assert.deepEqual(events, [dir === -1 ? 'land' : 'double'])
    advance(1, dir)
    assert.equal(p.airJump, dir === -1)
  }
})

test('buffered input does not cut a spring bounce or spend its fresh air jump', () => {
  const { run, p, advance, events } = setup('spring')
  Object.assign(p, { y: 177, vy: 240, floor: -1, coyote: 0, airJump: false })
  run.jump()
  advance(3)
  assert.deepEqual(events, ['land', 'spring'])
  assert.ok(p.vy < -380)
  assert.equal(p.airJump, true)
})

test('jump and dash together give both the lift and burst, without a second dash', () => {
  for (const delay of [0, 5]) {
    const { run, p, advance, events } = setup()
    run.jump()
    advance(delay)
    run.dash(1)
    advance(12, 1)
    assert.ok(p.x > 110 && p.y < 160)
    assert.equal(p.airJump, true)
    run.dash(-1)
    advance(1)
    assert.ok(p.vx > 0)
    assert.equal(events.filter((e) => e === 'dash').length, 1)
  }
})

test('a regular dash arrests descent and defeats a crab on contact', () => {
  const { run, p, advance, events } = setup('crab')
  const crab = enemy(run.islands[0], run.time)
  Object.assign(p, { x: crab.x - 34, y: 175, vy: 200, floor: -1, coyote: 0 })
  run.dash(1)
  advance(10)
  assert.equal(p.y, 175)
  assert.deepEqual(events, ['dash', 'stomp'])
  assert.equal(run.health, 3)
})

test('a double jump can dodge a side hit just before landing', () => {
  const { run, p, advance, events } = setup('crab')
  const crab = enemy(run.islands[0], run.time)
  Object.assign(p, { x: crab.x - 23, vx: 156, y: crab.y, vy: 140, floor: -1, coyote: 0 })
  run.jump()
  advance(8, 1)
  assert.deepEqual(events, ['double'])
  assert.equal(run.health, 3)
})

test('harmless side contact during invincibility preserves a buffered landing jump', () => {
  const { run, p, advance, events } = setup('crab')
  const crab = enemy(run.islands[0], run.time)
  Object.assign(p, { x: crab.x, y: crab.y, vy: 140, floor: -1, coyote: 0, invincible: 1 })
  run.jump()
  advance(8)
  assert.deepEqual(events, ['land', 'jump'])
  assert.equal(p.airJump, true)
})

test('reversing in midair brakes within one foot width', () => {
  const { run, p, advance } = setup()
  p.vx = 156
  run.jump()
  advance(9, -1)
  assert.ok(p.x < 74 + 8 && p.vx < 0)
})

test('a buffered press does not interrupt a stomp bounce', () => {
  const { run, p, advance, events } = setup('crab')
  const crab = enemy(run.islands[0], run.time)
  Object.assign(p, { x: crab.x, y: 161, vy: 200, floor: -1, coyote: 0, airJump: false })
  run.jump()
  advance(2)
  assert.deepEqual(events, ['stomp'])
  assert.ok(p.vy < -230)
  assert.equal(p.airJump, true)
})
