import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Run, step } from './game.js'

function start(level=0) {
  const run = new Run(level)
  run.state = 'playing'
  return run
}

test('passing beneath a flag cannot unlock a checkpoint or win', () => {
  const run = start()
  const flag = run.islands.find(b=>b.feature==='flag')
  Object.assign(run.player, {x:flag.mid, y:flag.y+2, floor:-1})
  run.tick(0,false)
  assert.equal(run.checkpoint,0)
  Object.assign(run.player, {x:run.goal, y:run.islands.at(-1).y+2})
  run.tick(0,false)
  assert.equal(run.state,'playing')
  assert.equal(run.checkpoint,0)
  run.player.y = run.islands.at(-1).y
  run.tick(0,false)
  assert.equal(run.state,'won')
})

test('a log rising through the feet catches and carries a falling otter', () => {
  const run = start()
  const index = run.islands.findIndex(b=>b.feature==='log')
  const log = run.islands[index]
  run.time = (3*Math.PI-index)/2.2 - step
  run.tick(0,false)
  Object.assign(run.player, {x:log.mid, y:log.y-0.1, floor:-1})
  for (let i=0; i<200; i++) {
    run.tick(0,false)
    assert.equal(run.player.floor,index)
    assert.equal(run.player.y,log.y)
  }
})
