import { landscape, foreground } from './scenery.js'
import { islandArt, spring, marker } from './islands.js'
import { otter, friend, fish, foe, enemySkins } from './cast.js'
import { box, shine, oval } from './pixels.js'
import { clamp, enemy, water } from './game.js'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const impact = { hurt: 0.2, splash: 0.16, stomp: 0.12, spring: 0.08 }

function at(ctx, x, y, fn, ...args) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  fn(ctx, ...args)
  ctx.restore()
}

function shoal(c, t) {
  for (let i = 0; i < 3; i++) {
    const x = i * 15,
      y = (i % 2) * 7 + Math.sin(t * 4 + i) * 2
    const fin = Math.round(2 + Math.sin(t * 13 + i))
    oval(c, '#09507880', x, y, 5, 2)
    box(c, '#09507880', x + 5, y - fin, 3, fin * 2 + 1)
    box(c, '#adfff4', x - 3, y)
    const rise = (t * 9 + i * 5) % 14
    box(c, '#e5ffffaa', x - 7 + Math.sin(t * 5 + i), y - rise, 2, 2)
  }
}

function knockout(c, age) {
  const radius = 5 + age * 60
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const x = radius * Math.cos(angle),
      y = radius * Math.sin(angle) - age * 22
    if (i % 2) {
      const size = Math.round(6 - age * 15)
      if (size < 1) continue
      oval(c, '#ffc267', x, y, size + 1)
      oval(c, '#fff8df', x, y - 1, size)
    } else {
      const size = Math.round(5 - age * 10)
      shine(c, x, y, size + 1, '#a73043')
      shine(c, x, y, size, '#ffe246')
      box(c, '#fff', x - 1, y - 1, 2, 2)
    }
  }
}

function ripple(c, age) {
  c.globalAlpha = Math.min(1, (0.44 - age) * 6)
  const radius = Math.round(6 + age * 70)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (radius - i * 3)
      box(c, i % 2 ? '#86ffff' : '#fff', x, i, side * 4, 2)
      box(c, '#b1ffff', x, -i, side * 4)
    }
    for (let i = 0; i < 3; i++) {
      const x = side * (radius + i * 4),
        y = -Math.sin(age * 7) * (7 + i * 5)
      oval(c, '#eaffff', x, y, 2)
      oval(c, '#3ecbdd', x, y, 1)
      box(c, '#fff', x - 1, y - 1)
    }
  }
}

export class Scene {
  constructor(canvas, run) {
    this.canvas = canvas
    this.c = canvas.getContext('2d', { alpha: false })
    this.art = run.islands.map((i) => islandArt(i, run.index))
    this.skins = enemySkins(run.islands, run.index)
    this.fore = foreground(run.index)
    this.background = landscape(run.index)
    this.reset(run)
  }

  reset(run) {
    this.run = run
    this.particles = []
    this.trail = []
    this.effects = []
    this.happyUntil = this.hurtUntil = 0
    this.cam = this.shake = this.time = 0
    this.resize()
  }

  resize() {
    const ratio = innerWidth / innerHeight
    const h = Math.round(clamp(317 / ratio, 270, 670))
    this.width = this.canvas.width = Math.round(h * ratio)
    this.height = this.canvas.height = h
    this.offset = Math.round((h - 270) * 0.43)
    this.cam = this.followPlayer()
    this.c.imageSmoothingEnabled = false
  }

  followPlayer() {
    const lead = Math.min(this.width * 0.3, 158)
    return clamp(this.run.player.x - lead, 0, Math.max(0, this.run.goal - this.width * 0.7))
  }

  burst(type, x, y) {
    if (!reducedMotion.matches && impact[type]) this.shake = Math.max(this.shake, impact[type])
    const spray = type === 'splash' || type === 'double' || type === 'dash'
    const gold = type === 'fish' || type === 'flag' || type === 'win'
    if (type === 'hurt' || type === 'splash') this.hurtUntil = this.time + 0.4
    if (type === 'fish' || type === 'heart' || type === 'stomp') this.happyUntil = this.time + 0.24
    if (type === 'stomp') {
      this.effects.push({ x, y, start: this.time, draw: knockout })
      return
    }
    if (type === 'double' || type === 'splash') {
      this.effects.push({ x, y: type === 'splash' ? water : y, start: this.time, draw: ripple })
    }
    const colors = spray
      ? ['#fff', '#32e2ff', '#9afff4']
      : gold
        ? ['#fff', '#ffeb56', '#ffb52b']
        : type === 'land' || type === 'jump'
          ? ['#ffffdd', '#c8f597', '#9cd541']
          : ['#ff636c', '#ff9638', '#fff']
    const n = type === 'win' ? (reducedMotion.matches ? 24 : 120) : type === 'splash' ? 28 : 10
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (type === 'win' ? 530 : 135),
        vy: -Math.random() * (n > 15 ? 260 : 100),
        color: colors[i % 3],
        life: Math.random() * 0.27 + (type === 'win' ? 1 : 0.25),
        gold,
        confetti: type === 'win' && i % 2 === 0,
      })
    }
  }

  reaction() {
    if (this.run.state === 'won') return 'cheer'
    if (this.run.state === 'lost' || this.time < this.hurtUntil) return 'hurt'
    if (this.time < this.happyUntil && !this.run.player.dash) return 'catch'
    return ''
  }

  render(dt) {
    const { run, c, width, height, offset } = this
    const p = run.player
    const t = (this.time += dt)
    const target = this.followPlayer()
    this.cam += (target - this.cam) * (1 - Math.exp(-dt * 9))
    const cam = Math.round(this.cam)
    this.shake = Math.max(0, this.shake - dt)
    c.setTransform(1, 0, 0, 1, 0, offset)
    this.background(c, cam, t, height - offset, width)
    c.translate(
      -cam + Math.round(Math.sin(t * 101) * this.shake * 15),
      Math.round(Math.cos(t * 79) * this.shake * 10)
    )
    const visible = (x, pad = 25) => x > cam - pad && x < cam + width + pad
    for (let x = cam + 310 - Math.floor((cam + t * 19) % 360); x < cam + width; x += 360) {
      at(c, x, water + 16, shoal, t)
    }
    for (const [i, b] of run.islands.entries()) {
      if (!visible(b.mid, b.w / 2 + 38)) continue
      const { x, y, w, mid, feature } = b
      c.drawImage(this.art[i], x - 9, Math.round(y) - 32)
      if (feature !== 'log') {
        box(c, '#224261', x - 1, water - 1, w + 2, 3)
        box(c, '#55dae0', x, water + 2, w, 1)
        for (let k = 0; k < 6; k++) {
          const wave = Math.sin(t * 4 + k * 2) * 4
          box(c, '#ccfff8', x + (k % 2) * w + wave - 6, water + (k % 3) * 2, 8 + wave, 1)
        }
      }
      if (['frog', 'bunny', 'bird', 'raccoon'].includes(feature)) {
        const perch = i === 0 ? 123 : mid + w * 0.18
        at(c, perch, y, friend, feature, t + i, p.x - perch)
      } else if (feature === 'flag' || feature === 'finish') {
        const finish = feature === 'finish'
        at(c, finish ? run.goal : mid, y, marker, finish, i <= run.checkpoint, t)
        if (finish)
          at(c, run.goal + 37, y, friend, ['bunny', 'raccoon', 'frog'][run.index], t, p.x - run.goal - 37)
      } else if (feature === 'spring') {
        at(c, mid, y, spring, run.time - b.bounce)
      } else if ((feature === 'bee' || feature === 'crab') && !b.gone) {
        const e = enemy(b, run.time)
        const dx = p.x - e.x
        const alert = Math.abs(dx) < 85 && Math.abs(p.y - e.y) < 70
        at(c, e.x, e.y, foe, this.skins[i], t + i, dx, alert)
      }
    }
    for (const f of run.fish) {
      if (f.caught || !visible(f.x)) continue
      const wave = t * 3 + f.x * 0.04
      oval(c, '#ffe2371a', f.x, f.y + 2 * Math.sin(wave), 12, 9)
      at(c, f.x, f.y + 2 * Math.sin(wave), fish, t + f.x / 64)
    }
    for (const ghost of this.trail) {
      c.globalAlpha = ghost.life * 2
      at(c, ghost.x, ghost.y, otter, ghost, t)
      ghost.life -= dt
    }
    this.trail = this.trail.filter((g) => g.life > 0)
    if (p.dash && dt && this.trail.length < 7) this.trail.push({ ...p, life: 0.13 })
    c.globalAlpha = 1
    this.effects = this.effects.filter((e) => t - e.start < 0.44)
    for (const e of this.effects) at(c, e.x, e.y, e.draw, t - e.start)
    if (p.floor >= 0) oval(c, '#17204582', p.x, p.y, 14, 2)
    if (p.floor >= 0 && Math.abs(p.vx) > 115) {
      for (let i = 0; i < 4; i++) {
        const progress = (p.stride / 26 + i / 4) % 1
        c.globalAlpha = 1 - progress
        box(c, '#fff4cd', p.x - (9 + progress * 22) * p.facing, p.y - progress * (i + 3), 3, 2)
      }
      c.globalAlpha = 1
    }
    if (p.invincible > 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.45
    at(c, p.x, p.y, otter, p, t, false, this.reaction())
    c.globalAlpha = 1
    if (p.cooldown > 0) {
      box(c, '#15263a', p.x - 11, p.y + 3, 22, 4)
      box(c, '#72fff1', p.x - 10, p.y + 4, 20 * (1 - p.cooldown / 0.72), 2)
    }
    for (const a of this.particles) {
      a.x += a.vx * dt
      a.y += a.vy * dt
      a.vy += dt * 325
      a.life -= dt
      if (a.confetti) {
        const flip = Math.sin(16 * a.life) > 0
        box(c, flip ? '#ff6379' : '#53fff1', a.x, a.y, flip ? 4 : 2, flip ? 2 : 4)
      } else if (a.gold) shine(c, a.x, a.y, a.life > 0.22 ? 2 : 1, a.color)
      else box(c, a.color, a.x, a.y, a.life > 0.18 ? 3 : 1, 2)
    }
    this.particles = this.particles.filter((a) => a.life > 0)
    c.setTransform(1, 0, 0, 1, 0, offset)
    for (let i = 0; i < 74; i++) {
      const x = (i * 71 + t * 8 + Math.sin(t + i) * 10 - cam * 0.78 + 8000) % 800
      const y = (i * 83 + Math.sin(i + t * 1.5) * 5) % 216
      if (x > width) continue
      c.globalAlpha = 0.48 + Math.sin(t * 1.7 + i) * 0.38
      if (run.index === 1 && i % 2 === 0) {
        const drift = (y + t * 17) % 220
        box(c, '#ffe166', x, drift, 4, 2)
        box(c, '#ff8149', x + Math.sin(t * 4 + i) * 2, drift + 2, 3)
      } else if (run.index === 2) {
        box(c, '#8ce8ff', x, y, 2, 2)
        c.globalAlpha *= 0.25
        oval(c, '#b4faff', x, y, 3)
      } else box(c, '#fff9a4', x, y, 1 + (i % 2), 1 + (i % 2))
    }
    c.globalAlpha = 1
    for (let i = 0; i < 6; i++) {
      const x = (i * 129 + 102 + Math.sin(t * 0.92 + i) * 19 - cam + 8000) % 800
      const y = 100 + Math.sin(t * 2 + i) * 9 + 18 * (i % 3)
      if (x > width) continue
      const wing = Math.round(2 + 1.5 * Math.cos(t * 16 + i))
      const color = ['#ffe75a', '#ff80ae', '#81fffa'][i % 3]
      for (const side of [-1, 1]) {
        box(c, color, x + side, y, wing * side, 3)
        box(c, color, x + side, y + 3, (wing - 1) * side, 2)
      }
      box(c, '#531e48', x, y + 1, 1, 4)
    }
    const front = Math.max(230, height - offset - 48 - Math.round((height - 270) * 0.26))
    for (let x = -Math.floor((cam * 1.3) % 800); x < width; x += 800) c.drawImage(this.fore, x, front)
  }
}
