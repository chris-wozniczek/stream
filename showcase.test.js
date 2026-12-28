import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courses } from './game.js'
import { Hunt, fishPerRiver } from './showcase/hunt.js'

test('previews wrap in both directions and keep catches separate per river', () => {
  const hunt = new Hunt()
  hunt.collect(0)
  hunt.turn(-1)
  assert.equal(hunt.level, courses.length - 1)
  assert.equal(hunt.has(0), false)
  hunt.collect(1)
  hunt.turn(1)
  assert.equal(hunt.level, 0)
  assert.equal(hunt.has(0), true)
  assert.equal(hunt.has(1), false)
  hunt.collect(0)
  assert.equal(hunt.caught.size, 2)
})

test('only a full set earns a crown and a fresh visit starts a new hunt', () => {
  const hunt = new Hunt()
  for (let level = 0; level < courses.length; level++) {
    for (let index = 0; index < fishPerRiver; index++) {
      assert.equal(hunt.complete, false)
      hunt.collect(index)
    }
    if (!hunt.complete) assert.match(hunt.hint, /another river/)
    hunt.turn(1)
  }
  assert.equal(hunt.complete, true)
  assert.match(hunt.hint, /crown/)
  assert.equal(new Hunt().caught.size, 0)
})
