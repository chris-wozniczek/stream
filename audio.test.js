import { test } from 'node:test'
import assert from 'node:assert/strict'

test('muted preference survives reload and pause silences queued notes', async (t) => {
  const notes = [],
    fades = []
  const param = {
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime(value) {
      fades.push(value)
    },
  }
  const context = {
    currentTime: 0,
    state: 'running',
    createGain: () => ({ gain: param, connect() {} }),
    createOscillator: () => ({
      frequency: param,
      connect: (node) => node,
      start: (at) => notes.push(at),
      stop() {},
    }),
  }
  const store = new Map()
  globalThis.window = {
    navigator: { userActivation: { hasBeenActive: false } },
    AudioContext: class {
      constructor() {
        return context
      }
    },
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => store.get(key),
      setItem: (key, value) => store.set(key, value),
    },
  })
  t.after(() => {
    delete globalThis.window
    delete globalThis.localStorage
  })
  const audio = await import('./audio.js')
  assert.ok(!audio.unlock())
  audio.music(0)
  assert.equal(notes.length, 0)
  window.navigator.userActivation.hasBeenActive = true
  assert.ok(audio.unlock())
  assert.ok(!audio.unlock())
  audio.music(0)
  context.currentTime = 0.13
  audio.music(0)
  context.currentTime = 0.32
  audio.music(0)
  assert.deepEqual(notes, [0, 0, 0.36, 0.36])
  audio.silence()
  audio.sound('win')
  assert.equal(notes.length, 4)
  audio.unlock()
  audio.sound('fish', 1)
  assert.equal(notes.length, 6)
  audio.toggle()
  assert.deepEqual(fades, [0, 0])
  const reloaded = await import('./audio.js?reload')
  assert.equal(reloaded.enabled, false)
  reloaded.unlock()
  reloaded.music(0)
  assert.equal(notes.length, 6)
})
