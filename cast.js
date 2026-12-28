import { box, oval, poly, shine } from './pixels.js'

const ink = '#251932',
  light = '#fff3c1',
  fur = '#b95e36',
  dark = '#703637'
const palette = {
  x: ink,
  b: dark,
  f: fur,
  t: '#e78b43',
  y: '#ffbe62',
  c: light,
  h: '#f6b978',
  n: '#170f27',
  w: '#fffef5',
  p: '#ff8b73',
  r: '#ec3542',
  a: '#a31b3d',
  o: '#ff663d',
  u: '#704032',
  g: '#f3a124',
  l: '#ffdf36',
  s: '#fff78a',
}

function sprite(rows) {
  return (c, x, y, colors = palette) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (colors[row[i]]) box(c, colors[row[i]], x + i, y + j)
      }
    })
  }
}

const face = sprite([
  '           xxxxxxxxxx',
  '    xxxxxxxxbtttttttbxxx',
  '  xxfttfxxfttyyyyyyytttfxx',
  ' xfttttttftttttttttttttttfx',
  ' xftbbfftttttttttttttttttfx',
  ' xfbppbfffttttttttttttttttfx',
  ' xfbpbffffffftttttttttttftfx',
  '  xbbffffffffffftttttttfffffx',
  '   xbbffffffnnnffffffffnnnffx',
  '  xbbffffffnwwnnffffffnwwnnfx',
  '  xbbffffffnwwnnffhhhfnwwnnfx',
  '  xbbffffffnnnnnhcccccnnnnnfx',
  '  xbbfffpppnnnnhccnnnccnnnnpx',
  '  xbbbffppphcccccwnnncccccccx',
  ' xxbbbbbffhcccccccnnncccccccx',
  '   xxbbbbhcccccccccnccccccccxx',
  '  xx xbbbhccccccnnncnnnccccx',
  '      xbbbhcccccccccccccccx',
  '       xbbbhhccccccccccchx',
  '        xxxbbhhhhhhhhhxxx',
  '           xxxxxxxxxxx',
])

const torso = sprite([
  '    xbbbbbbxxx',
  '   xbbfffhcccxx',
  '  xbbfffhcccccfx',
  ' xbbffffhccccccfx',
  ' xbbffffhcccccccx',
  'xbbfffffhcccccccx',
  'xbbfffffhcccccccx',
  'xbbfffffhcccccccx',
  'xbbfffffhhccccchx',
  'xbbbbffffhhhcchbx',
  ' xbbbbfffffhhbbx',
  '  xxbbbbbbbbbbx',
  '    xxxxxxxxxx',
])

function expression(c, mood, t) {
  for (const x of [11, 22]) {
    const side = x === 11 ? 1 : -1
    if (mood === 'hurt' || mood === 'cheer' || mood === 'blink') {
      box(c, fur, x, 8, 5, 5)
      if (mood === 'hurt') {
        for (let i = 0; i < 5; i++) box(c, ink, x + 1 + side * (1 - Math.abs(i - 2)), 8 + i, 3)
      } else {
        box(c, ink, x, 11, 5, 2)
        if (mood === 'cheer') {
          box(c, fur, x + 1, 11, 3, 2)
          box(c, ink, x + 1, 10, 3, 2)
        }
      }
    } else if (mood === 'dash') {
      for (let i = 0; i < 5; i++) {
        const slope = Math.round(side * (i - 2) * 0.6)
        box(c, fur, x + i, 7, 1, 2 + slope)
        box(c, ink, x + i, 8 + slope, 1, 2)
      }
    } else if (mood === 'gasp') {
      box(c, ink, x + 1, 6, 3)
      box(c, light, x + 3, 11)
    } else if (mood === 'catch') {
      shine(c, x + 2, 10, 2, '#ffe559')
      box(c, '#fff', x + 1, 9, 2, 2)
    }
  }
  if (['cheer', 'catch', 'hurt', 'gasp'].includes(mood)) {
    box(c, light, 16, 16, 7)
    oval(c, ink, 19, 16, mood === 'gasp' ? 1 : 3, mood === 'hurt' ? 1 : 2)
    if (mood !== 'hurt') box(c, '#ff8182', 18, 17, 3)
  }
  if (mood === 'hurt' || mood === 'gasp') {
    const y = 4 + Math.round(3 * Math.sin(t * 13))
    box(c, ink, 0, y, 3, 5)
    oval(c, ink, 1, y + 4, 2)
    oval(c, '#5deeff', 1, y + 4, 1)
    box(c, '#fff', 1, y + 1, 1, 3)
  }
}

function paw(c, x, y) {
  oval(c, ink, x, y, 4, 4)
  oval(c, dark, x, y, 3, 3)
  oval(c, fur, x, y - 1, 3, 2)
  box(c, '#ec9855', x - 1, y - 2, 3)
}

function tail(c, t, lift) {
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i <= 11; i++) {
      const f = i / 11,
        x = -5 - i * 2
      const y = -7 + Math.sin(f * Math.PI) * 3 - f * f * (lift + 3 * Math.sin(t * 7 - f * 2))
      const r = Math.round(4 - 2 * f) - layer
      oval(c, layer ? dark : ink, x, y, r + 1, r)
      if (layer) box(c, fur, x - 1, y - r, 3)
    }
  }
}

function scarf(c, t, wind, tilt) {
  const length = wind ? 23 : 16
  for (let i = length; i >= 0; i--) {
    const wave = Math.sin(t * (wind ? 16 : 8) - i * 0.34)
    const y = -20 + ((wave * 2.5 + tilt) * i) / length
    box(c, ink, -11 - i, y, 2, 6)
    box(c, i > length - 4 ? '#ffae4e' : '#dc1c39', -11 - i, y + 1, 2, 4)
    box(c, '#ff7542', -11 - i, y + 1, 2)
  }
  box(c, ink, -10, -20, 21, 7)
  box(c, '#ab1637', -9, -20, 19, 6)
  box(c, '#f63635', -8, -19, 17, 4)
  box(c, '#ff9151', 2, -16, 6, 1)
  oval(c, ink, -10, -17, 3, 3)
  oval(c, '#ff4735', -10, -17, 2, 2)
  box(c, '#ffa358', -11, -18, 2)
}

export function otter(c, p, t, portrait = false, reaction = '') {
  c.save()
  c.scale(p.facing, 1)
  let mood = reaction
  if (!portrait) {
    const cheer = reaction === 'cheer'
    const dash = p.dash > 0 && !cheer
    const flying = p.floor < 0 && !cheer && !dash
    const falling = flying && p.vy > 45
    const running = !flying && !cheer && !dash && Math.abs(p.vx) > 8
    const wave = !reaction && !running && !flying && !dash && t % 5.5 > 4.6
    const stride = running ? Math.sin(p.stride * 0.13) : 0
    const bob = running ? -Math.round(2 * stride * stride) : Math.round(Math.sin(t * 3.6))
    const spread = cheer || falling || reaction === 'hurt'
    if (dash && !reaction) mood = 'dash'
    else if (!reaction && falling && p.vy > 230) mood = 'gasp'
    else if (!reaction && (t % 3.7 < 0.12 || wave)) mood = wave ? 'cheer' : 'blink'

    if (cheer) c.translate(0, -Math.round(Math.abs(Math.sin(t * 8)) * 9))
    tail(c, t, falling ? 10 : dash ? 6 : flying || running ? 3 : 0)
    for (const side of [-1, 1]) {
      const fx = dash ? -9 + side * 4 : side * (5 + (flying || cheer ? 4 : 5 * stride))
      const fy = dash
        ? -6 + side * 2
        : -3 - Math.round(Math.max(0, side * stride * 4)) - (flying && side < 0 ? 4 : 0)
      oval(c, ink, fx * 0.65, fy - 2, 4, 3)
      oval(c, dark, fx * 0.65, fy - 2, 3, 2)
      oval(c, ink, fx, fy, 4, 2)
      oval(c, dark, fx, fy, 3, 1)
    }
    c.translate(running ? 1 : 0, flying || dash ? 0 : bob)
    if (spread) {
      oval(c, ink, 10, -14, 6, 4)
      oval(c, fur, 10, -14, 5, 3)
    }
    paw(c, spread ? 14 : 10, spread ? -17 : flying ? -14 : -10)
    torso(c, -9, -17)
    const squash = !flying && !cheer ? Math.round(p.squash * 43) : 0
    c.translate(0, dash ? 4 : squash)
    scarf(c, t, running || dash || flying, falling ? -9 : flying ? 6 : running || dash ? -1 : 5)
    if (spread || wave) {
      oval(c, ink, -10, -14, 5, 4)
      oval(c, fur, -10, -14, 4, 3)
      paw(c, -14, -17 + Math.round(Math.sin(t * 21) * 3))
    } else paw(c, flying || dash ? -10 : -5 - stride * 4, -10 - Math.abs(stride) * 2)
    if (dash) c.translate(8, 3)
    else if (running) c.translate(2, 0)
    else if (flying) c.translate(0, falling ? 1 : -1)
  }
  c.translate(-14, -37)
  oval(c, ink, 26, 4, 4)
  oval(c, fur, 26, 4, 3)
  oval(c, dark, 26, 4, 2)
  box(c, '#ffa17c', 27, 4, 2, 2)
  face(c, 0, 0)
  box(c, ink, 0, 14, 5)
  box(c, ink, 28, 14, 4)
  box(c, ink, 28, 16, 3)
  box(c, '#d78050', 12, 14)
  box(c, '#d78050', 14, 15)
  box(c, '#d78050', 25, 14)
  box(c, '#d78050', 24, 15)
  if (mood) expression(c, mood, t)
  c.restore()
}

const coin = sprite([
  '       uu',
  '     uulluuu',
  '    ullsssllu   uu',
  '   ulswwssslluuuylu',
  '  ulswlllllllglsslu',
  ' ulsllnnllllllgllu',
  ' ulsllnnllssllggu',
  ' ullllllllslllgllu',
  '  ugllssllgggguyylu',
  '   uggllllgguu uulu',
  '    uugggguu     u',
  '      uuuu',
])

export function fish(c, t) {
  coin(c, -10, -6)
  if (t % 2 < 0.6) shine(c, 4, -6, 1 + Math.round(2 * Math.sin((t % 2) * 5)))
}

export function heart(c, full) {
  const draw = sprite([
    '  xxx   xxx',
    ' xooox xooox',
    'xowwrooorrrrx',
    'xowrrrorrrrrx',
    'xrrrrrrrrrrrx',
    'xarrrrrrrrrax',
    ' xarrrrrrrax',
    '  xarrrrrax',
    '   xarrrax',
    '    xarax',
    '     xax',
    '      x',
  ])
  draw(c, 0, 0, full ? palette : { x: ink, o: '#516384', w: '#516384', r: '#354361', a: '#354361' })
}

const frog = sprite([
  '   xxxx    xxxx',
  '  xssllxxxxslllx',
  ' xswwnlssslwwnlx',
  ' xwwnnnlllwwnnnx',
  ' xwwnnnlllwwnnnx',
  'xllllllgrgllllllx',
  'xlppplllllllppplx',
  'xglcccnnnnnccclgx',
  ' xgcccccccccccgx',
  ' xglhccccccchlgx',
  'xllglgccccglglllx',
  'xggglgccchglggggx',
  ' xxxxxxxxxxxxxxx',
])

const greeting = sprite([' xx xx', 'xppxppx', 'xwprrrx', 'xrrrrrx', ' xrrrx', '  xrx', '   x'])

export function friend(c, kind, t, dx) {
  const near = Math.abs(dx) < 44
  const hop = Math.round(Math.max(0, Math.sin(t * (near ? 9 : 3)) - 0.55) * (near ? 22 : 11))
  oval(c, '#17204570', 0, 0, 8 - Math.round(hop / 3), 1)
  c.save()
  c.translate(0, -hop)
  if (dx > 0) c.scale(-1, 1)
  if (near) greeting(c, 6, -32 + 2 * Math.sin(t * 5))
  if (kind === 'frog') {
    frog(c, -8, -13, { ...palette, l: '#82de44', s: '#d9ff74', g: '#339455', r: '#6fc537' })
    if (near) {
      box(c, ink, -3, -6, 6, 3)
      box(c, '#ff777c', -2, -4, 4)
    }
  } else if (kind === 'bird') {
    poly(c, ink, [3, -7, 14, -11, 11, -4, 5, -3])
    oval(c, ink, 0, -7, 8, 7)
    oval(c, '#3173bc', 0, -7, 7, 6)
    oval(c, '#5ee0ef', -1, -9, 6, 4)
    oval(c, light, -2, -4, 5, 3)
    box(c, ink, -5, -10, 2, 3)
    box(c, '#ffaf27', -10, -7, 4, 2)
    const flap = near ? Math.round(4 + 4 * Math.sin(t * 27)) : hop
    oval(c, ink, 5, -6 - flap, 5, 4)
    oval(c, '#3ba4ed', 5, -6 - flap, 4, 3)
    box(c, '#9afaff', 3, -8 - flap, 4)
  } else {
    const bunny = kind === 'bunny',
      color = bunny ? '#fff0cd' : '#9b9aa7'
    if (!bunny) {
      const wag = Math.round(3 * Math.sin(t * (near ? 12 : 5)))
      oval(c, ink, 10, -6 + wag, 7, 4)
      for (let i = 0; i < 4; i++) box(c, i % 2 ? color : dark, 4 + i * 3, -9 + wag, 3, 7)
    }
    for (const x of [-5, 5]) {
      const ear = x + (bunny ? Math.round(2 * Math.sin(t * 6 + x)) : 0)
      oval(c, ink, ear, -17, 3, bunny ? 8 : 3)
      oval(c, color, ear, -17, 2, bunny ? 7 : 2)
      if (bunny) box(c, '#ff9ba1', ear, -22, 1, 7)
    }
    oval(c, ink, 0, -7, 8, 7)
    oval(c, color, 0, -7, 7, 6)
    oval(c, ink, 0, -12, 10, 7)
    oval(c, color, 0, -12, 9, 6)
    if (!bunny) box(c, '#564459', -9, -15, 19, 6)
    for (const x of [-5, 4]) {
      if (near) box(c, ink, x - 1, -13, 4)
      else box(c, ink, x, -14, 2, 3)
      box(c, '#ff9390', x - 1, -10, 3)
    }
    oval(c, light, 0, -9, 3, 2)
    box(c, bunny ? '#ff8486' : ink, -1, -11, 3, 2)
  }
  c.restore()
}

export function enemySkins(islands, level) {
  let walker = level,
    flyer = level + 1
  return islands.map(({ feature }) => {
    if (feature === 'crab') return ['crab', 'hermit', 'king'][walker++ % 3]
    if (feature === 'bee') return flyer++ % 2 ? 'moth' : 'bee'
  })
}

function claws(c, kind, t, alert) {
  if (kind === 'hermit') {
    oval(c, ink, 0, -7, 9, 9)
    oval(c, '#6270cc', 0, -7, 8, 8)
    oval(c, '#80eee2', 0, -8, 6, 6)
    oval(c, '#44418b', 0, -8, 4, 4)
    box(c, '#80eee2', -1, -10, 3, 4)
    box(c, '#80eee2', 1, -8, 5, 2)
    box(c, light, -4, -13, 4, 2)
  }
  if (kind === 'king') {
    for (const x of [-5, 0, 5]) {
      const y = x === 0 ? -14 : -11
      poly(c, ink, [x - 5, -4, x, y - 2, x + 5, -4])
      poly(c, '#ffbf2f', [x - 4, -4, x, y, x + 4, -4])
      box(c, light, x - 1, y + 2, 2, 3)
    }
  }
  for (const side of [-1, 1]) {
    const snap = Math.sin(t * (alert ? 16 : 5) + side)
    const x = side * 13,
      y = Math.round((alert ? -8 : -5) + snap * 2)
    box(c, ink, side * 10 - 2, y, 4, 4 - y)
    const size = kind === 'king' ? 6 : 5
    oval(c, ink, x, y, size, size)
    oval(c, kind === 'king' ? '#ff731f' : '#f33c52', x, y, size - 1, size - 1)
    box(c, '#ffac65', x - 3, y - 2, 2, 3)
    box(c, ink, x - 1, y - size, 2, snap > 0 ? 7 : 3)
    for (let i = 0; i < 2; i++) {
      const step = Math.round(Math.sin(t * 18 + i * 3 + side))
      box(c, ink, side * (4 + i * 5) + step - 2, 5, 5, 4 - Math.abs(step))
      box(c, '#e44754', side * (4 + i * 5) + step - 1, 6, 3)
    }
  }
}

function wings(c, moth, t) {
  const flap = Math.round(3 * Math.sin(t * (moth ? 19 : 39)))
  for (const side of [-1, 1]) {
    const x = side * (moth ? 12 : 7),
      y = -8 + flap
    if (moth) {
      oval(c, ink, x, 1, 6, 5)
      oval(c, '#9741ae', x, 1, 5, 4)
      poly(c, ink, [side * 5, -3, side * 9, y - 5, side * 19, y - 8, side * 17, -1, side * 8, 3])
      poly(c, '#ff8adc', [side * 6, -3, side * 10, y - 4, side * 18, y - 6, side * 16, -2, side * 9, 2])
      oval(c, '#663c92', x, y, 3, 3)
    } else {
      oval(c, ink, x, y, 6, 5)
      oval(c, '#afffff', x, y, 5, 4)
      oval(c, '#fff', x, y, 3, 2)
    }
    box(c, light, x - 1, y - 1, 2, 2)
    box(c, ink, side * 3, -11, 1, 6)
    box(c, ink, side * 4 - 1, -13, 3, 3)
  }
}

const shellColors = {
  crab: ['#db2844', '#ff7351'],
  hermit: ['#cf2157', '#ff6780'],
  king: ['#a42d65', '#e84853'],
  bee: ['#eb8c24', '#ffdc41'],
  moth: ['#853880', '#db84ff'],
}

export function foe(c, kind, t, dx, alert) {
  if (dx > 0) c.scale(-1, 1)
  const flying = kind === 'bee' || kind === 'moth'
  if (flying) wings(c, kind === 'moth', t)
  else claws(c, kind, t, alert)
  const [base, top] = shellColors[kind]
  oval(c, ink, 0, 0, 10, 7)
  oval(c, base, 0, 0, 9, 6)
  oval(c, top, 0, -2, 8, 4)
  if (kind === 'bee') box(c, ink, 6, -4, 2, 9)
  for (const side of [-1, 1]) {
    const x = side * 4 - 1
    box(c, light, x - 1, -2, 4, 5)
    box(c, ink, x - 1, -1, 2, 4)
    box(c, ink, x - 1, -3, 4, 2)
    box(c, ink, x - side * 2, -2, 2, 2)
    if (alert) box(c, light, x, 4, 2, 2)
  }
  box(c, ink, -2, 3, 5, alert ? 3 : 1)
  if (alert) box(c, '#ff8182', -1, 5, 3)
}
