import * as audio from '../audio.js'
import { fish, friend, heart, otter } from '../cast.js'
import { courses } from '../game.js'
import { spring } from '../islands.js'
import { box, surface } from '../pixels.js'
import { Hunt, fishPerRiver } from './hunt.js'
import { catchFrame, drawPhone } from './phone.js'
import { river } from './river.js'

const el = (id) => document.getElementById(id)
const canvas = (id) => el(id).querySelector('canvas')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const hunt = new Hunt()
const guide = el('instructions')
const app = el('app')
const friends = ['frog', 'bunny', 'raccoon']
let scene, messageTimer, demoMove
let mouse = 0,
  target = 0,
  facing = 1,
  time = 1
let jumpAt = -1,
  phoneAt = -1,
  hopAt = -1,
  demoAt = -1,
  catchAt = -1,
  greetAt = -1
let playing = false

function sound(type) {
  if (playing) audio.sound(type, hunt.caught.size || 1)
}

function sprite(canvas, draw, x, y) {
  const c = canvas.getContext('2d')
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.save()
  c.translate(x, y)
  draw(c)
  c.restore()
}

const icon = document.createElement('link')
icon.rel = 'icon'
icon.href = surface(34, 34, (c) => {
  c.translate(16, 43)
  otter(c, { facing: 1 }, 0, true)
}).toDataURL()
document.head.append(icon)

const lives = canvas('hearts').getContext('2d')
for (let i = 0; i < 3; i++) {
  heart(lives, true)
  lives.translate(17, 0)
}
sprite(canvas('score'), (c) => fish(c, 1), 10, 9)
el('total').textContent = '/ ' + hunt.total
courses.forEach(() => el('dots').append(document.createElement('span')))

function message(text) {
  clearTimeout(messageTimer)
  el('message').textContent = text
  messageTimer = setTimeout(() => (el('message').textContent = ''), 2200)
}

function burst(button, draw, count = 8) {
  if (reduced.matches) return
  const rect = button.getBoundingClientRect()
  for (let i = 0; i < count; i++) {
    const particle = surface(22, 18, draw)
    particle.className = 'particle'
    particle.style.left = rect.x + rect.width / 2 + 'px'
    particle.style.top = rect.y + rect.height / 2 + 'px'
    document.body.append(particle)
    const x = (Math.random() - 0.5) * 42
    const y = Math.random() * 14 + 8
    const animation = particle.animate(
      [
        { transform: 'translate(-50%, -50%) scale(.5)' },
        { transform: `translate(${x * 0.65}vmin, -${y}vmin)` },
        { transform: `translate(${x}vmin, -${y - 5}vmin) scale(.2)`, opacity: 0 },
      ],
      650 + Math.random() * 450
    )
    animation.onfinish = () => particle.remove()
  }
}
function love(c) {
  c.translate(4, 3)
  heart(c, true)
}
function gold(c) {
  c.translate(10, 9)
  fish(c, 1)
}

function jump(springboard) {
  jumpAt = time
  if (springboard) hopAt = time
  sound(springboard ? 'spring' : 'jump')
  if (reduced.matches) message(springboard ? 'Boing!' : 'Hop!')
}

const coins = Array.from({ length: fishPerRiver }, (_, i) => {
  const button = document.createElement('button')
  button.className = 'fish'
  button.dataset.index = i
  button.setAttribute('aria-label', 'Catch golden fish ' + (i + 1))
  button.style.animationDelay = -i * 0.45 + 's'
  const coin = surface(24, 20, () => {})
  button.append(coin)
  el('stage').before(button)
  button.onclick = () => {
    burst(button, gold, 4)
    hunt.collect(i)
    catchAt = time
    el('count').textContent = hunt.caught.size
    el('score').setAttribute('aria-label', hunt.caught.size + ' of ' + hunt.total + ' caught. Fish hunt hint')
    button.hidden = true
    sound(hunt.complete ? 'win' : 'fish')
    if (hunt.complete) {
      burst(el('otter'), gold, 24)
      jumpAt = time
    }
    if (hunt.complete || coins.every((item) => item.hidden)) message(hunt.hint)
  }
  return button
})

function changeRiver(direction) {
  hunt.turn(direction)
  scene = river(el('river'), el('island'), hunt.level)
  scene.resize()
  el('resident').setAttribute('aria-label', 'Greet the ' + friends[hunt.level])
  el('name').textContent = courses[hunt.level].name
  Array.from(el('dots').children).forEach((dot, i) => dot.classList.toggle('current', i === hunt.level))
  el('message').textContent = ''
  coins.forEach((button, i) => (button.hidden = hunt.has(i)))
  if (direction) {
    sound('flag')
    if (!reduced.matches) el('river').animate([{ opacity: 0.35 }, { opacity: 1 }], 320)
  }
}

el('prev').onclick = () => changeRiver(-1)
el('next').onclick = () => changeRiver(1)
el('otter').onclick = () => jump(false)
el('mushroom').onclick = () => jump(true)
el('score').onclick = () => message(hunt.hint)
el('title').onclick = () => {
  sound('win')
  burst(el('title'), gold, 16)
  message('A little otter with a big appetite!')
}
el('bird').onclick = () => {
  sound('fish')
  if (reduced.matches) return message('Chirp chirp!')
  el('bird').animate(
    [
      { transform: 'none' },
      { transform: 'translate(-16vw, -9vh)' },
      { transform: 'translate(-37vw, 4vh)' },
      { transform: 'translate(-60vw, -30vh)', offset: 0.6 },
      { transform: 'translate(40vw, -30vh)', offset: 0.61 },
      { transform: 'translate(8vw, -6vh)' },
      { transform: 'none' },
    ],
    2400
  )
}
el('hearts').onclick = () => {
  sound('heart')
  burst(el('otter'), love)
  message('The otter loves you too!')
}
el('resident').onclick = () => {
  greetAt = time
  const greetings = ['Ribbit!', 'Hop to it!', 'Got any snacks?']
  sound('double')
  burst(el('resident'), love, 4)
  message(greetings[hunt.level])
}
el('sound').onclick = () => {
  if (!playing && audio.enabled) audio.unlock()
  else audio.toggle()
  playing = audio.enabled
  sound('heart')
  el('sound').setAttribute('aria-pressed', playing)
}
el('sound').hidden = !(window.AudioContext || window.webkitAudioContext)
el('expand').hidden = !document.fullscreenEnabled
el('expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    message('Fullscreen unavailable')
  }
}
document.onfullscreenchange = () => el('expand').setAttribute('aria-pressed', !!document.fullscreenElement)

el('help').onclick = () => guide.showModal()
el('ios').onclick = () => {
  phoneAt = -1
  el('phone-hint').value = el('phone-hint').defaultValue
  app.showModal()
  sound('flag')
}
el('phone').onclick = () => {
  phoneAt = time
  el('phone-hint').value = 'Golden fish caught! Tap again.'
  sound('fish')
}
for (const dialog of [guide, app]) {
  dialog.querySelector('.close').onclick = () => dialog.close()
}
for (const button of guide.querySelectorAll('[data-move]')) {
  button.onclick = () => {
    demoAt = time
    demoMove = button.dataset.move
    sound(demoMove === 'move' ? 'land' : demoMove)
  }
}

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.repeat || guide.open || app.open) return
  const key = event.key.toLowerCase()
  const action = { arrowleft: 'prev', arrowright: 'next', m: 'sound', f: 'expand' }[key]
  if (action && !el(action).hidden) el(action).click()
  if (key === ' ' && document.activeElement === document.body) {
    event.preventDefault()
    jump(false)
  }
})
document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || reduced.matches) return
  target = (2 * event.clientX) / innerWidth - 1
  if (Math.abs(target) > 0.05) facing = Math.sign(target)
})

function demo(t) {
  const elapsed = time - demoAt
  const duration = demoMove === 'dash' ? 0.35 : 0.85
  const progress = elapsed / duration
  const active = progress < 1
  const dashing = active && demoMove === 'dash'
  const moving = active && demoMove === 'move'
  const jumping = active && demoMove === 'jump'
  const x = dashing || moving ? (reduced.matches ? 175 : 45 + progress * 145) : 120
  const arc = progress < 0.4 ? progress * 2.5 : (1 - progress) / 0.6
  const y = jumping ? (reduced.matches ? 15 : Math.sin(arc * 2.5) * (progress < 0.4 ? 10 : 15)) : 0
  sprite(
    el('demo'),
    (c) =>
      otter(
        c,
        {
          facing: 1,
          stride: t * 120,
          vx: moving ? 100 : 0,
          dash: Number(dashing),
          floor: jumping ? -1 : 0,
          squash: 0,
        },
        t
      ),
    Math.round(x),
    54 - Math.round(y)
  )
}

function draw(t) {
  scene.draw(t, mouse)
  sprite(canvas('bird'), (c) => friend(c, 'bird', t, -100), 14, 24)
  const bounce = time - hopAt
  const jumping = time - jumpAt < 0.58 && !reduced.matches
  const height = jumping ? Math.sin(((time - jumpAt) * Math.PI) / 0.58) * (bounce < 0.58 ? 55 : 22) : 0
  el('otter').style.top = -height / 4 + 'cqh'
  sprite(
    canvas('otter'),
    (c) => {
      const mood = time - catchAt < 0.45 ? 'catch' : ''
      otter(c, { facing, floor: jumping ? -1 : 0, squash: 0 }, t, false, mood)
      if (hunt.complete) {
        box(c, '#7f3718', -9, -42, 18, 6)
        box(c, '#ffcf21', -8, -41, 16, 4)
        for (const x of [-8, -1, 5]) box(c, '#fff468', x, -44, 3, 5)
        box(c, '#ff3443', -1, -40, 3, 2)
      }
    },
    35,
    45
  )
  sprite(canvas('resident'), (c) => friend(c, friends[hunt.level], t, time - greetAt < 1 ? 20 : 100), 20, 50)
  sprite(canvas('mushroom'), (c) => spring(c, bounce), 18, 20)
  coins.forEach((button, i) => {
    if (!button.hidden) sprite(button.firstChild, (c) => fish(c, t + i * 0.5), 12, 12)
  })
}

changeRiver(0)
new ResizeObserver(() => scene.resize()).observe(el('river'))
let previous = 0
function frame(now) {
  requestAnimationFrame(frame)
  if (now - previous < 1000 / 32) return
  time += Math.min((now - previous) / 1000, 0.1)
  previous = now
  mouse += (target - mouse) * 0.09
  const t = reduced.matches ? 1 : time
  if (guide.open) demo(t)
  else draw(t)
  if (app.open) drawPhone(canvas('phone'), el('river'), el('island'), t, catchFrame(time - phoneAt, reduced.matches))
  if (playing && !document.hidden) audio.music(hunt.level)
}
requestAnimationFrame(frame)
