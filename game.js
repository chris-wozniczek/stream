// Islands are [left, grass height, width, resident or feature].
export const courses = [
  {
    name: 'Willow Creek',
    target: 25,
    islands: [
      [-120, 188, 278, 'sign'],
      [224, 159, 92, 'frog'],
      [379, 184, 116, 'bird'],
      [561, 146, 75],
      [700, 179, 139, 'crab'],
      [910, 161, 96, 'flag'],
      [1100, 193, 96, 'spring'],
      [1260, 123, 91, 'bunny'],
      [1420, 155, 78, 'log'],
      [1564, 181, 127, 'crab'],
      [1759, 147, 90, 'flag'],
      [1924, 165, 70, 'log'],
      [2056, 134, 88, 'frog'],
      [2210, 182, 132, 'crab'],
      [2410, 150, 224, 'finish'],
    ],
  },
  {
    name: 'Maple Falls',
    target: 30,
    islands: [
      [-120, 177, 280, 'bunny'],
      [238, 172, 75, 'log'],
      [386, 138, 77, 'bird'],
      [538, 188, 123, 'crab'],
      [739, 177, 92, 'spring'],
      [900, 112, 94, 'flag'],
      [1111, 151, 87, 'bee'],
      [1278, 171, 70, 'log'],
      [1423, 137, 70, 'raccoon'],
      [1578, 171, 117, 'crab'],
      [1784, 141, 83, 'flag'],
      [1968, 184, 92, 'spring'],
      [2133, 119, 98, 'bee'],
      [2317, 158, 70, 'log'],
      [2465, 188, 107, 'crab'],
      [2648, 142, 74, 'bird'],
      [2818, 133, 224, 'finish'],
    ],
  },
  {
    name: 'Moonlit Run',
    target: 35,
    islands: [
      [-120, 188, 280, 'raccoon'],
      [249, 145, 89, 'bee'],
      [425, 173, 73, 'log'],
      [585, 139, 118, 'crab'],
      [806, 182, 90, 'spring'],
      [973, 111, 92, 'flag'],
      [1181, 146, 84, 'bee'],
      [1349, 164, 78, 'log'],
      [1516, 131, 108, 'crab'],
      [1711, 161, 72, 'log'],
      [1861, 127, 94, 'bee'],
      [2062, 180, 90, 'spring'],
      [2231, 119, 100, 'flag'],
      [2425, 151, 76, 'log'],
      [2590, 186, 108, 'crab'],
      [2788, 140, 90, 'frog'],
      [2963, 159, 84, 'log'],
      [3145, 142, 224, 'finish'],
    ],
  },
]

export const water = 219
export const step = 1 / 120
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function overPlatform(x, island) {
  return x >= island.x - 8 && x <= island.x + island.w + 8
}

function moveSpeed(vx, dir, grounded) {
  const accel = (dir * vx < 0 ? 2200 : grounded ? 1550 : 1050) * step
  vx = clamp(vx, -178, 178)
  return vx + clamp(dir * 156 - vx, -accel, accel)
}

function fallSpeed(vy, cutJump = false) {
  return Math.min(360, vy + (cutJump ? 1360 : 690) * step)
}

function logTop(island, time, i) {
  return island.base + 14 * Math.sin(time * 2.2 + i)
}

function enemyContact(island, time, x, y) {
  if (island.gone || (island.feature !== 'crab' && island.feature !== 'bee')) return
  const e = enemy(island, time)
  if (Math.abs(x - e.x) <= 19 && y >= e.y - 9 && y <= e.y + 33) return e
}

// Check foot overlap at touchdown, not where the jump button was pressed.
function landingSoon(run, dir) {
  let { x, y, vx, vy } = run.player
  if (vy <= 0) return false
  for (let n = 0; n < 8; n++) {
    vx = moveSpeed(vx, dir, false)
    x = clamp(x + vx * step, 12, run.goal)
    vy = fallSpeed(vy)
    const nextY = y + vy * step
    const time = run.time + n * step
    for (const [i, island] of run.islands.entries()) {
      const moving = island.feature === 'log'
      const top = moving ? logTop(island, time, i) : island.y
      const previous = moving && n > 0 ? logTop(island, time - step, i) : island.y
      const landing = overPlatform(x, island) && y <= previous && nextY >= top
      // Let a stomp bounce, but never defer an air jump through a side hit.
      const e = enemyContact(island, time, x, landing ? top : nextY)
      if (e && !landing && y < e.y) return true
      if (e && run.player.invincible <= n * step) return false
      if (landing) return true
    }
    y = nextY
  }
  return false
}

function makeCourse(index) {
  const fish = []
  const islands = courses[index].islands.map(([x, y, w, feature], i, all) => {
    const next = all[i + 1]
    if (next) {
      // Guide the jump from takeoff, not down the face of a lower island.
      const spring = feature === 'spring'
      const start = spring ? x + w / 2 + 4 : x + w - 7
      const end = next[0] + 12
      const trail = spring
        ? [y - 52, y - 98, y - 124, y - 117, next[1] - 26]
        : [y - 40, y - 72, Math.min(y - 44, next[1] - 36)]
      trail.forEach((height, n) => {
        fish.push({ x: start + (end - start) * n / (trail.length - 1), y: height, caught: false })
      })
    }
    return { x, y, w, feature, base: y, mid: x + w / 2 }
  })
  return { islands, fish, goal: islands.at(-1).x + 94 }
}

export class Run {
  constructor(index = 0, emit = () => {}) {
    Object.assign(this, makeCourse(index))
    this.index = index
    this.emit = emit
    this.time = this.count = this.checkpoint = 0
    this.health = 3
    this.state = 'ready'
    this.respawn(0)
  }

  spawn(x, i) {
    this.player = {
      x,
      y: this.islands[i].y,
      vx: 0,
      vy: 0,
      facing: 1,
      floor: i,
      coyote: 0.1,
      airJump: true,
      jumpBuffer: 0,
      dash: 0,
      cooldown: 0,
      invincible: 0,
      squash: 0,
      stride: 0,
      dashJumpUntil: 0,
    }
    this.safe = i
  }

  respawn(i) {
    if (i === 0) return this.spawn(74, i)
    const island = this.islands[i]
    const hazard = ['spring', 'crab', 'bee'].includes(island.feature)
    this.spawn(hazard ? island.x + 16 : island.mid, i)
  }

  hurt(fell) {
    const p = this.player
    if (p.invincible > 0 && !fell) return
    this.emit(fell ? 'splash' : 'hurt', p.x, p.y)
    if (--this.health === 0) {
      this.state = 'lost'
      return
    }
    if (fell) {
      this.respawn(this.safe)
    } else {
      p.vy = -185
      p.vx = -p.facing * 90
      p.floor = -1
      p.dash = 0
    }
    this.player.invincible = 1.55
  }

  get speedStar() {
    // Allow only floating-point drift from accumulating 1/120-second steps.
    return this.time <= courses[this.index].target + 1e-9
  }

  retry() {
    this.health = 3
    this.respawn(this.checkpoint)
    this.state = 'playing'
    this.player.invincible = 1
  }

  jump() {
    this.player.jumpBuffer = 0.12
  }

  dash(dir) {
    const p = this.player
    if (p.cooldown > 0) return
    if (dir) p.facing = dir
    p.dash = 0.15
    // A dash pressed a few frames after jump still belongs to the same move.
    if (this.time >= p.dashJumpUntil || p.vy > 0) p.vy = 0
    p.cooldown = 0.72
    this.emit('dash', p.x, p.y - 12)
  }

  tick(dir, held) {
    if (this.state !== 'playing') return
    this.time += step
    const p = this.player
    for (const prop of ['dash', 'cooldown', 'invincible', 'squash', 'coyote', 'jumpBuffer']) {
      p[prop] = Math.max(0, p[prop] - step)
    }
    if (p.jumpBuffer && (p.coyote || (p.airJump && !landingSoon(this, dir)))) {
      const second = !p.coyote
      if (second) p.airJump = false
      p.jumpBuffer = p.coyote = p.squash = 0
      p.dashJumpUntil = this.time + 0.06
      p.boost = false
      p.floor = -1
      p.vy = second ? -260 : -300
      this.emit(second ? 'double' : 'jump', p.x, p.y)
    }
    if (p.dash > 0) {
      p.vx = p.facing * 410
    } else {
      if (dir) p.facing = dir
      p.vx = moveSpeed(p.vx, dir, p.floor >= 0)
    }
    if (!p.dash || p.vy !== 0) {
      p.vy = fallSpeed(p.vy, !held && p.vy < 0 && !p.boost)
    }
    p.x = clamp(p.x + p.vx * step, 12, this.goal)
    p.stride += Math.abs(p.vx) * step
    const before = p.y
    p.y += p.vy * step
    if (p.y < 24) {
      p.y = 24
      p.vy = Math.max(p.vy, 0)
    }
    const previousFloor = p.floor
    p.floor = -1
    for (const [i, island] of this.islands.entries()) {
      const previousTop = island.y
      if (island.feature === 'log') {
        island.y = logTop(island, this.time, i)
        if (previousFloor === i) p.y += island.y - previousTop
      }
      const { y, mid, feature } = island
      if (!overPlatform(p.x, island)) continue
      if (before <= previousTop && p.y >= y && p.vy >= 0) {
        if (previousFloor === -1 && p.vy > 70) {
          this.emit('land', p.x, y)
          p.squash = 0.105
        }
        p.floor = i
        p.y = y
        p.vy = 0
        p.airJump = true
        p.boost = false
        p.coyote = 0.1
        this.safe = i
        if (feature === 'spring' && Math.abs(p.x - mid) < 19) {
          p.vy = -402
          p.coyote = p.dash = p.jumpBuffer = 0
          p.boost = true
          p.floor = -1
          island.bounce = this.time
          this.emit('spring', mid, y)
        }
      }
    }
    if (p.y >= water + 7) return this.hurt(true)
    for (const f of this.fish) {
      if (f.caught || Math.abs(f.x - p.x) > 17 || Math.abs(f.y - p.y + 16) > 24) continue
      f.caught = true
      this.count++
      this.emit('fish', f.x, f.y)
      if (this.count % 10 === 0 && this.health < 3) {
        this.health++
        this.emit('heart', p.x, p.y - 36)
      }
    }
    for (const [i, island] of this.islands.entries()) {
      if (
        island.feature === 'flag' &&
        i > this.checkpoint &&
        p.x >= island.mid &&
        p.x <= island.x + island.w &&
        p.y <= island.y
      ) {
        this.checkpoint = this.safe = i
        this.emit('flag', island.mid, island.y - 38)
      }
      const e = enemyContact(island, this.time, p.x, p.y)
      if (!e) continue
      if (p.dash || (p.vy > 0 && before < e.y)) {
        island.gone = true
        this.emit('stomp', e.x, e.y)
        if (!p.dash) {
          p.vy = -245
          p.jumpBuffer = 0
          p.airJump = p.boost = true
        }
      } else this.hurt(false)
    }
    if (p.x >= this.goal && p.y <= this.islands.at(-1).y && this.state === 'playing') {
      this.state = 'won'
      this.emit('win', p.x, p.y)
    }
  }
}

export function enemy(island, time) {
  const bee = island.feature === 'bee'
  // Leave a clear landing and recovery spot at the upstream edge.
  const left = island.x + 46
  const right = island.x + island.w - 12
  return {
    x: left + (right - left) * (1 + Math.sin(time * 1.9)) / 2,
    y: island.y - (bee ? 47 + 18 * Math.cos(time * 3.2) : 9),
  }
}
