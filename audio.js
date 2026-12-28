let ctx
let beat = 0
let next = 0
let enabled = true

export function unlock() {
  if (!enabled || !window.AudioContext) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
}

export function toggle() {
  enabled = !enabled
  if (enabled) unlock()
  else ctx?.suspend()
  return enabled
}

function tone(note, length, volume, wave = 'triangle', delay = 0, slide = 0) {
  if (!enabled || !ctx) return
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
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + length)
}

export function sound(type) {
  const tune = {
    fish: [84, 91],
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
  if (!ctx || !enabled || ctx.currentTime < next) return
  next = ctx.currentTime + [0.18, 0.155, 0.194][level]
  const key = [0, 5, -3][level]
  const bass = [48, 43, 45, 41, 48, 43, 41, 43][Math.floor(beat / 8)]
  if (beat % 4 === 0) tone(bass + key, 0.86, 0.095)
  if (beat % 4 === 2) tone(bass + key + 19, 0.29, 0.045)
  const n = melody[beat % 32]
  if (n) tone(n + key + (beat > 31 ? -12 : 0), 0.44, 0.049, 'sine')
  beat = (beat + 1) % 64
}
