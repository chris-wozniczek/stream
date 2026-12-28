let ctx, output
let beat = 0
let next = 0
export let enabled = true
try {
  enabled = localStorage.getItem('stream:muted') !== 'true'
} catch {
  /* Storage can be disabled. */
}

export function unlock() {
  if (!enabled || window.navigator.userActivation?.hasBeenActive === false) return
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  try {
    ctx ??= new Audio()
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    if (!output) {
      output = ctx.createGain()
      output.connect(ctx.destination)
      return true
    }
  } catch {
    /* Keep playing if the device has no audio output. */
  }
}

export function silence(restart = false) {
  // Retire this mix instead of suspending and replaying queued notes on resume.
  output?.gain.setTargetAtTime(0, ctx.currentTime, 0.005)
  output = null
  next = 0
  if (restart) beat = 0
}

export function toggle() {
  enabled = !enabled
  try {
    localStorage.setItem('stream:muted', String(!enabled))
  } catch {
    /* Keep the preference in memory. */
  }
  if (enabled) unlock()
  else silence()
}

function tone(note, length, volume, wave = 'triangle', delay = 0, slide = 0) {
  if (!output) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const start = ctx.currentTime + delay
  const hz = 440 * 2 ** ((note - 69) / 12)
  osc.type = wave
  osc.frequency.setValueAtTime(hz, start)
  if (slide) osc.frequency.exponentialRampToValueAtTime(hz * 2 ** (slide / 12), start + length)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.007)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(output)
  osc.start(start)
  osc.stop(start + length)
}

export function sound(type, count = 1) {
  if (!output) return
  if (type === 'fish') {
    const pitch = [79, 81, 84, 86, 88][(count - 1) % 5]
    tone(pitch, 0.19, 0.12)
    tone(pitch + 7, 0.25, 0.07, 'sine', 0.055)
    return
  }
  if (type === 'stomp' || type === 'hurt') tone(57, 0.15, 0.19, 'sine', 0, -26)
  if (type === 'win') {
    for (const note of [48, 60, 64, 67]) tone(note, 0.58, 0.08, 'triangle', 0.52)
  }
  const tune = {
    flag: [72, 76, 79, 84],
    heart: [81, 84, 91],
    win: [72, 76, 79, 84, 79, 84, 88, 91],
    stomp: [67, 79],
    splash: [64, 57, 52],
  }[type]
  if (tune) tune.forEach((n, i) => tone(n, 0.32, 0.12, 'triangle', i * 0.075))
  else if (type === 'jump' || type === 'double' || type === 'spring') {
    tone(type === 'jump' ? 60 : 67, 0.23, 0.08, 'square', 0, 16)
  } else if (type === 'dash') tone(74, 0.24, 0.08, 'triangle', 0, -25)
  else if (type === 'hurt') tone(49, 0.33, 0.09, 'sawtooth', 0, -15)
  else if (type === 'land') tone(40, 0.09, 0.09, 'sine')
}

const melody = [
  76, 0, 79, 81, 0, 79, 72, 0, 74, 0, 0, 76, 74, 0, 72, 0, 69, 0, 72, 76, 0, 79, 81, 0, 79, 0, 76, 0, 74, 0,
  0, 0,
]

export function music(level) {
  if (!output || ctx.currentTime + 0.075 < next) return
  const delay = Math.max(0, next - ctx.currentTime)
  next = ctx.currentTime + delay + [0.18, 0.155, 0.194][level]
  const key = [0, 5, -3][level]
  const bass = [48, 43, 45, 41, 48, 43, 41, 43][Math.floor(beat / 8)]
  if (beat % 4 === 0) tone(bass + key, 0.86, 0.095, 'triangle', delay)
  if (beat % 4 === 2) tone(bass + key + 19, 0.29, 0.045, 'triangle', delay)
  const n = melody[beat % 32]
  if (n) tone(n + key + (beat > 31 ? -12 : 0), 0.44, 0.049, 'sine', delay)
  beat = (beat + 1) % 64
}
