import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Run, courses, step } from './game.js'

function start(level = 0) {
  const run = new Run(level)
  run.state = 'playing'
  return run
}

test('passing beneath a flag cannot unlock a checkpoint or win', () => {
  const run = start()
  const flag = run.islands.find((b) => b.feature === 'flag')
  Object.assign(run.player, { x: flag.mid, y: flag.y + 2, floor: -1 })
  run.tick(0, false)
  assert.equal(run.checkpoint, 0)
  Object.assign(run.player, { x: run.goal, y: run.islands.at(-1).y + 2 })
  run.tick(0, false)
  assert.equal(run.state, 'playing')
  assert.equal(run.checkpoint, 0)
  run.player.y = run.islands.at(-1).y
  run.tick(0, false)
  assert.equal(run.state, 'won')
})

test('a log rising through the feet catches and carries a falling otter', () => {
  const run = start()
  const index = run.islands.findIndex((b) => b.feature === 'log')
  const log = run.islands[index]
  run.time = (3 * Math.PI - index) / 2.2 - step
  run.tick(0, false)
  Object.assign(run.player, { x: log.mid, y: log.y - 0.1, floor: -1 })
  for (let i = 0; i < 200; i++) {
    run.tick(0, false)
    assert.equal(run.player.floor, index)
    assert.equal(run.player.y, log.y)
  }
})

test('jumping just off a ledge still allows exactly one air jump', () => {
  const run = start()
  const p = run.player
  while (p.floor === 0) run.tick(1, true)
  run.jump()
  run.tick(1, true)
  assert.ok(p.vy < 0 && p.airJump)
  run.jump()
  run.tick(1, true)
  assert.ok(p.vy < 0 && !p.airJump)
  const vy = p.vy
  run.jump()
  run.tick(1, true)
  assert.ok(p.vy > vy)
})

test('holding jump clears more height than tapping', () => {
  function apex(held) {
    const run = start()
    run.jump()
    do run.tick(0, held)
    while (run.player.vy < 0)
    return run.player.y
  }
  assert.ok(apex(true) < apex(false) - 20)
})

test('a dash cannot be chained until it recharges', () => {
  const run = start()
  run.dash(1)
  for (let i = 0; i < 25; i++) run.tick(0, false)
  run.dash(-1)
  assert.equal(run.player.dash, 0)
  for (let i = 0; i < 70; i++) run.tick(0, false)
  run.dash(-1)
  assert.ok(run.player.dash > 0)
  assert.equal(run.player.facing, -1)
})

test('retry restores hearts at the checkpoint and keeps fish collected only once', () => {
  const run = start()
  const i = run.islands.findIndex((b) => b.feature === 'flag')
  run.spawn(run.islands[i].mid, i)
  run.tick(0, false)
  assert.equal(run.checkpoint, i)
  for (let n = 0; n < 3; n++) {
    Object.assign(run.player, { x: run.fish[0].x, y: run.fish[0].y + 15, floor: -1 })
    run.tick(0, false)
    run.hurt(true)
  }
  assert.equal(run.state, 'lost')
  run.retry()
  assert.equal(run.player.floor, i)
  assert.equal(run.count, 1)
  assert.equal(run.health, 3)
  assert.equal(run.state, 'playing')
})

test('the last tick on target earns a speed star but the next tick does not', () => {
  for (const [i, course] of courses.entries()) {
    const run = start(i)
    for (let tick = 0; tick < course.target / step; tick++) run.tick(0, false)
    assert.ok(run.speedStar)
    run.tick(0, false)
    assert.ok(!run.speedStar)
  }
})

for (const [i, course] of courses.entries()) {
  test(course.name + ' is traversable using just movement, jump and dash', () => {
    const run = start(i)
    while (run.state === 'playing' && run.time < 45) {
      const p = run.player
      const island = run.islands[p.floor]
      const next = run.islands[run.safe + 1]
      if (island?.feature === 'crab' && !island.gone) run.dash(1)
      if (island && next && island.feature !== 'spring' && p.x >= island.x + island.w - 13) run.jump()
      if (!island && next && p.airJump && p.vy > 0 && p.y > next.y - 15 && p.x < next.x - 10) run.jump()
      const brake = !island && next && p.x > next.mid - 9
      run.tick(brake ? 0 : 1, true)
    }
    assert.equal(run.state, 'won')
    assert.ok(run.count > run.fish.length / 2)
    assert.equal(
      run.checkpoint,
      run.islands.findLastIndex((b) => b.feature === 'flag')
    )
  })
}
