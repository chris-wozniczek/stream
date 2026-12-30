import { Run, courses, step } from './game.js'
import { Scene } from './scene.js'
import { heart, fish, otter } from './cast.js'
import { enabled, sound, music, toggle, unlock, silence } from './audio.js'
import { controls } from './controls.js'

const el = (id) => document.getElementById(id)
const menu = document.querySelector('dialog')
const keys = controls(document.querySelectorAll('[data-key]'), press)
const axis = () => Number(keys.has('right')) - Number(keys.has('left'))
let run, scene, paused, noticeUntil, menuAt
let last = performance.now(),
  accumulator = 0
const hitstop = { stomp: 0.055, hurt: 0.075, splash: 0.045 }
const bests = courses.map(() => ({ fish: 0, time: 0 }))

function readBest(i) {
  const best = bests[i]
  try {
    const fish = Number(localStorage.getItem('stream:' + i))
    const time = Number(localStorage.getItem('time:' + i))
    if (fish > best.fish) best.fish = fish
    if (time > 0 && (!best.time || time < best.time)) best.time = time
  } catch {
    // Keep session records when storage is unavailable.
  }
  return best
}

const main = document.querySelector('main')
const haptics = window.webkit?.messageHandlers?.streamHaptics
if (haptics) main.classList.add('ios')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let startX

function position(x) {
  return Math.min(100, Math.max(0, (100 * (x - startX)) / (run.goal - startX)))
}

const portrait = el('portrait').getContext('2d')
portrait.translate(16, 43)
otter(portrait, { facing: 1 }, 0, true)
const icon = document.createElement('link')
icon.rel = 'icon'
icon.href = portrait.canvas.toDataURL()
document.head.append(icon)
const gold = el('gold').getContext('2d')
gold.translate(10, 7)
fish(gold, 1)

function launch(level = 0) {
  silence(true)
  accumulator = 0
  run = new Run(level, effect)
  if (scene?.run.index === level) scene.reset(run)
  else scene = new Scene(el('world'), run)
  startX = run.player.x
  el('river').textContent = String(level + 1).padStart(2, '0')
  el('name').textContent = courses[level].name
  el('flags').replaceChildren()
  run.islands.forEach(({ feature, mid }, i) => {
    if (feature !== 'flag') return
    const flag = document.createElement('span')
    flag.style.left = position(mid) + '%'
    flag.dataset.index = i
    el('flags').append(flag)
  })
  if (motion.matches && !main.classList.contains('opening')) {
    el('world').animate([{ opacity: 0.3 }, { opacity: 1 }], 320)
  }
  el('total').textContent = '/ ' + run.fish.length
  el('notice').textContent = ''
  noticeUntil = 0
  el('you').hidden = false
  el('help').style.opacity = level === 0 ? 1 : 0
  resume()
}

function effect(type, x, y) {
  if (type === 'flag') {
    for (const flag of el('flags').children) {
      flag.classList.toggle('reached', Number(flag.dataset.index) <= run.checkpoint)
    }
  }
  if (motion.matches && ['heart', 'hurt', 'splash'].includes(type)) {
    el('hearts').animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
      230
    )
  }
  scene.burst(type, x, y)
  if (haptics && ['jump', 'double', 'dash', 'fish'].includes(type)) haptics.postMessage(type)
  sound(type, run.count)
  // Freeze only physics for the impact; keep particles and input responsive.
  if (hitstop[type]) accumulator -= hitstop[type]
  const text = {
    flag: 'Checkpoint!',
    heart: '+1 Heart',
    spring: 'Boing!',
    stomp: 'K.O.!',
    win: 'River clear!',
  }[type]
  if (text) {
    el('notice').textContent = text
    noticeUntil = scene.time + 1
  }
}

function updateHud() {
  const p = run.player
  const count = String(run.count).padStart(2, '0')
  if (el('caught').textContent !== count) {
    el('caught').textContent = count
    if (run.count && motion.matches) {
      el('gold').animate([{ transform: 'scale(1.4) rotate(-15deg)' }, { transform: 'none' }], 180)
    }
  }
  const hearts = el('hearts')
  if (hearts.dataset.health !== String(run.health)) {
    const c = hearts.getContext('2d')
    c.clearRect(0, 0, 45, 12)
    for (let i = 0; i < 3; i++) {
      c.save()
      c.translate(i * 16, 0)
      heart(c, i < run.health)
      c.restore()
    }
    hearts.dataset.health = run.health
    hearts.setAttribute('aria-label', run.health + ' hearts')
  }
  const progress = position(p.x)
  el('distance').style.width = progress + '%'
  const percent = String(Math.round(progress))
  if (el('track').getAttribute('aria-valuenow') !== percent)
    el('track').setAttribute('aria-valuenow', percent)
  const clock = run.state === 'ready' ? '' : run.time.toFixed(1) + 's'
  if (el('timer').textContent !== clock) el('timer').textContent = clock
  if (run.state === 'ready') {
    el('you').style.left = (p.x / scene.width) * 100 + '%'
    el('you').style.top =
      ((p.y - 42 + scene.offset + 2 * Math.sin(scene.time * 5)) / scene.height) * 100 + '%'
  } else {
    el('you').hidden = true
    if (run.time > 3) el('help').style.opacity = 0
  }
  if (scene.time > noticeUntil && el('notice').textContent) el('notice').textContent = ''
}

function resume() {
  menu.close()
  if (run.state === 'playing') unlock()
  keys.clear()
  paused = false
  menuAt = null
  last = performance.now()
}

function panel(title, details, actions, stars = 0) {
  paused = true
  silence()
  keys.clear()
  el('label').textContent =
    'River ' + (run.index + 1) + ' / ' + courses.length + '  •  ' + courses[run.index].name
  el('title').textContent = title
  el('details').textContent = details
  el('stars').replaceChildren()
  if (stars) {
    for (let n = 0; n < 3; n++) {
      const star = document.createElement('span')
      if (n < stars) star.className = 'shine'
      star.style.animationDelay = n * 0.15 + 's'
      el('stars').append(star)
    }
    el('stars').setAttribute('aria-label', stars + ' of 3 stars')
  } else el('stars').removeAttribute('aria-label')
  el('actions').replaceChildren()
  for (const [label, action] of actions) {
    const btn = document.createElement('button')
    btn.textContent = label
    btn.disabled = !action
    btn.onclick = action
    el('actions').append(btn)
  }
  if (!menu.open) menu.showModal()
  el('actions').firstElementChild.focus()
}

function rivers() {
  const choices = courses.map((course, i) => {
    if (i && !readBest(i - 1).time && i > run.index) return [course.name + '  •  Locked', null]
    const best = readBest(i)
    const time = best.time ? '  •  ' + best.time.toFixed(2) + 's' : ''
    return [course.name + time, () => launch(i)]
  })
  panel('Rivers', 'Choose a river to start a new run.\nClear each river to unlock the next.', [
    ['Resume current run', resume],
    ...choices,
  ])
}

function instructions() {
  const moves = el('touch').offsetWidth
    ? 'Hold or slide between ◀ and ▶\nHold Jump for height • Tap twice to double jump\nDash through enemies'
    : 'Move with ← → or A / D\nSpace to jump • Twice to double jump\nShift to dash through enemies'
  return moves + '\nCatch 10 fish to restore a heart'
}

function pause() {
  if (main.classList.contains('opening')) return
  if (run.state === 'won' || run.state === 'lost') return
  if (paused) return resume()
  panel('Paused', instructions(), [
    ['Resume', resume],
    ['Restart river', () => launch(run.index)],
    ['Choose river', rivers],
  ])
}

function finish() {
  const restart = ['Restart river', () => launch(run.index)]
  if (run.state === 'lost') {
    panel('Overboard!', 'Jump on enemies or dash through them.\nHold jump to leap higher.', [
      [
        run.checkpoint ? 'Retry from checkpoint' : 'Try again',
        () => {
          run.retry()
          resume()
        },
      ],
      restart,
    ])
    return
  }
  const final = run.index === courses.length - 1
  const best = readBest(run.index)
  best.fish = Math.max(best.fish, run.count)
  best.time = Math.min(best.time || Infinity, run.time)
  try {
    localStorage.setItem('stream:' + run.index, best.fish)
    localStorage.setItem('time:' + run.index, best.time)
  } catch {
    /* Storage may be blocked in an embedded browser. */
  }
  const catchTarget = Math.ceil(run.fish.length * 0.8)
  const speedTarget = courses[run.index].target
  const stars = 1 + Number(run.count >= catchTarget) + Number(run.speedStar)
  panel(
    final ? 'Stream complete!' : 'River clear!',
    run.count +
      ' / ' +
      run.fish.length +
      ' fish  •  ' +
      run.time.toFixed(2) +
      's\n' +
      'Records: ' +
      best.fish +
      ' fish  •  ' +
      best.time.toFixed(2) +
      's\n' +
      '3 stars: ' +
      catchTarget +
      ' fish in ' +
      speedTarget +
      's',
    [
      [
        final ? 'Play again' : 'Next: ' + courses[run.index + 1].name,
        () => launch(final ? 0 : run.index + 1),
      ],
      restart,
    ],
    stars
  )
}

function press(key) {
  if (paused || menuAt !== null) return
  unlock()
  run.state = 'playing'
  if (key === 'jump') run.jump()
  if (key === 'dash') run.dash(axis())
}

el('play').onclick = () => {
  main.classList.remove('opening')
  unlock()
}

const bindings = {
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowLeft: 'left',
  KeyA: 'left',
  KeyW: 'jump',
  ArrowUp: 'jump',
  Space: 'jump',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyX: 'dash',
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (main.classList.contains('opening')) {
    if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.key === 'Enter')) return
    if (e.key === 'Enter') {
      e.preventDefault()
      el('play').click()
      return
    }
    if (bindings[e.code] && !e.repeat) main.classList.remove('opening')
  }
  if (e.code === 'KeyP' || e.code === 'Escape') {
    e.preventDefault()
    if (!e.repeat) pause()
    return
  }
  if (e.code === 'KeyM' && !e.repeat) mute()
  if (e.code === 'KeyF' && !e.repeat) fullscreen()
  if (paused || !bindings[e.code]) return
  e.preventDefault()
  if (!e.repeat) keys.input(e.code, bindings[e.code])
})
addEventListener('keyup', (e) => keys.input(e.code))
// Some browsers only unlock on touch release. Catch the first action once.
addEventListener('pointerup', () => {
  if (paused || run.state !== 'playing' || !unlock()) return
  const p = run.player
  if (p.dash) sound('dash')
  else if (p.vy < 0 && !p.boost && !p.invincible) sound(p.airJump ? 'jump' : 'double')
})
function mute() {
  toggle()
  updateSound()
}
function updateSound() {
  el('sound').classList.toggle('muted', !enabled)
  el('sound').setAttribute('aria-label', enabled ? 'Mute sound' : 'Enable sound')
}
async function fullscreen() {
  if (!document.fullscreenEnabled) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    /* The browser may deny fullscreen. */
  }
}
if (!document.fullscreenEnabled) el('expand').style.display = 'none'
el('sound').onclick = mute
updateSound()
el('pause').onclick = pause
el('expand').onclick = fullscreen
menu.oncancel = (e) => {
  e.preventDefault()
  pause()
}
addEventListener('resize', () => {
  scene.resize()
  if (paused) {
    scene.render(0)
    updateHud()
    if (el('title').textContent === 'Paused') el('details').textContent = instructions()
  }
})
function leaveGame() {
  keys.clear()
  if (run.state === 'playing' && !paused) pause()
}
addEventListener('blur', leaveGame)
addEventListener('stream:pause', leaveGame)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leaveGame()
})
document.oncontextmenu = (e) => e.preventDefault()

function frame(now) {
  const elapsed = Math.max(0, Math.min(0.06, (now - last) * 0.001))
  last = now
  if (!paused) {
    accumulator += elapsed
    while (accumulator >= step) {
      run.tick(axis(), keys.has('jump'))
      accumulator -= step
    }
    if (run.state === 'playing') music(run.index)
    if (run.state === 'won' || run.state === 'lost') {
      menuAt ??= scene.time + (run.state === 'won' ? 1.1 : 0.5)
      if (scene.time >= menuAt) finish()
    }
    scene.render(elapsed)
    updateHud()
  }
  requestAnimationFrame(frame)
}

launch()
requestAnimationFrame(frame)
