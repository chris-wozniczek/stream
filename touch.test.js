import { test } from 'node:test'
import assert from 'node:assert/strict'
import { controls } from './controls.js'

function button(key) {
  return {
    dataset: { key },
    setPointerCapture() {},
    classList: {
      toggle(name, value) {
        this[name] = value
      },
    },
  }
}

test('aliases and fingers do not release each other or double-trigger', () => {
  const presses = []
  const keys = controls([], (key) => presses.push(key))
  keys.input('ArrowRight', 'right')
  keys.input('KeyD', 'right')
  keys.input('KeyD')
  keys.input(1, 'jump')
  keys.input(2, 'jump')
  keys.input(1)
  assert.ok(keys.has('right') && keys.has('jump'))
  assert.deepEqual(presses, ['right', 'jump'])
  keys.input(2)
  assert.ok(!keys.has('jump'))
  keys.input(3, 'jump')
  assert.deepEqual(presses, ['right', 'jump', 'jump'])
})

test('slide to reverse, cancel and pause clear the correct pressed states', (t) => {
  const left = button('left'),
    right = button('right'),
    jump = button('jump')
  globalThis.document = { elementFromPoint: () => left }
  t.after(() => delete globalThis.document)
  const keys = controls([left, right, jump], () => {})
  const thumb = { pointerId: 1, preventDefault() {} }
  right.onpointerdown(thumb)
  jump.onpointerdown({ ...thumb, pointerId: 2 })
  right.onpointermove(thumb)
  assert.ok(left.classList.pressed && !right.classList.pressed && jump.classList.pressed)
  jump.onpointercancel({ pointerId: 2 })
  assert.ok(keys.has('left') && !keys.has('jump'))
  keys.clear()
  right.onpointermove(thumb)
  assert.ok(!keys.has('left') && !left.classList.pressed)
})
