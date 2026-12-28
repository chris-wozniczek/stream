import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Run, courses, enemy, step } from './game.js'

// Take off early on these descents to land before the crab patrol.
const earlyJumps = [[7, 8], [8, 12, 13], [13]]

for (const [level, course] of courses.entries()) {
  test(`${course.name}: a clean run can collect every fish and both flags`, () => {
    const events = []
    const run = new Run(level, (type) => events.push(type))
    run.state = 'playing'
    while (run.state === 'playing' && run.time < 30) {
      const p = run.player
      const island = run.islands[p.floor]
      const lead = earlyJumps[level].includes(p.floor) ? 46 : 16
      if (island && island.feature !== 'spring' && p.x >= island.x + island.w - lead) {
        run.jump()
      } else if (
        island && !island.gone && ['crab', 'bee'].includes(island.feature) &&
        enemy(island, run.time).x - p.x < 40
      ) {
        run.dash(1)
      }
      run.tick(1, true)
    }
    assert.equal(run.state, 'won')
    assert.equal(run.count, run.fish.length)
    assert.equal(events.filter((type) => type === 'flag').length, 2)
    assert.equal(
      events.filter((type) => type === 'spring').length,
      run.islands.filter((i) => i.feature === 'spring').length
    )
    assert.ok(!events.includes('hurt') && !events.includes('splash'))
  })

  test(`${course.name}: a fall leaves room to rest before each hazard`, () => {
    for (const [i, island] of course.islands.entries()) {
      if (!['spring', 'crab', 'bee'].includes(island[3])) continue
      const run = new Run(level)
      run.state = 'playing'
      run.safe = i
      run.hurt(true)
      for (let t = 0; t < 6; t += step) {
        run.tick(0, false)
        assert.equal(run.player.floor, i)
        assert.equal(run.health, 2)
      }
      if (island[3] === 'spring') {
        for (let t = 0; t < 2 && run.player.floor !== i + 1; t += step) run.tick(1, false)
        assert.equal(run.player.floor, i + 1)
        assert.equal(run.health, 2)
      }
    }
  })
}

test('clearing a flag in the air updates both fall recovery and retry', () => {
  const run = new Run()
  run.state = 'playing'
  const i = run.islands.findIndex((island) => island.feature === 'flag')
  const flag = run.islands[i]
  Object.assign(run.player, { x: flag.mid, y: flag.y - 30, floor: -1 })
  run.tick(1, false)
  run.hurt(true)
  assert.equal(run.player.floor, i)
  run.retry()
  assert.equal(run.player.floor, i)
})
