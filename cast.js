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

export function otter(c, p, t, portrait = false) {
  c.save()
  const flying = p.floor < 0
  const running = !flying && Math.abs(p.vx) > 8
  const bob = running ? Math.round(Math.sin(p.stride * 0.26)) : Math.round(Math.sin(t * 3.6))
  const dash = p.dash > 0
  c.scale(p.facing, 1)
  if (!portrait) {
    if (dash) c.transform(1, 0, -0.38, 0.78, -6, 0)
    else if (p.squash > 0) c.scale(1.1, 0.87)
    else if (running) c.transform(1, 0, -0.085, 1, -1, 0)

    const tip = (flying ? -15 : -8) + Math.round(3 * Math.sin(t * 7))
    poly(c, ink, [-5, -12, -13, -8, -20, -7, -26, tip - 2, -27, tip + 2, -22, -2, -15, -1, -6, -2, 0, -6])
    poly(c, dark, [-6, -11, -14, -7, -20, -6, -25, tip, -21, -3, -13, -2, -5, -4])
    poly(c, fur, [-7, -10, -16, -6, -22, -6, -17, -4, -8, -5])
    box(c, dark, -5, -8, 10, 5)
    for (const side of [-1, 1]) {
      const stride = running ? Math.sin(p.stride * 0.13) : flying ? 0.8 : 0
      const fx = side * (5 + 4 * stride)
      const fy = -3 - Math.round(Math.max(0, side * stride * 3))
      oval(c, ink, fx, fy, 4, 2)
      oval(c, dark, fx, fy, 3, 1)
    }
    c.translate(0, flying ? 0 : bob)
    oval(c, ink, 9, flying ? -15 : -11, 3, 4)
    oval(c, fur, 9, flying ? -15 : -11, 2, 3)
    torso(c, -9, -17)
    const arm = running ? Math.round(Math.sin(p.stride * 0.13) * 4) : flying ? -4 : 0
    oval(c, ink, -5 + arm, flying ? -13 : -11, 4, 4)
    oval(c, dark, -5 + arm, flying ? -13 : -11, 3, 3)
    oval(c, fur, -5 + arm, flying ? -14 : -12, 3, 2)
    for (let i = 0; i < 17; i++) {
      const y = -21 + Math.sin(t * 10 + i / 3) * 1.7 + (running || flying ? 0 : i * 0.32)
      box(c, ink, -26 + i, y, 2, 6)
      box(c, '#d4213c', -26 + i, y + 1, 2, 4)
      box(c, '#ff7542', -26 + i, y + 1, 2)
    }
    box(c, ink, -10, -20, 21, 7)
    box(c, '#ab1637', -9, -20, 19, 6)
    box(c, '#f63635', -8, -19, 17, 4)
    box(c, '#ff9151', 2, -16, 6, 1)
    oval(c, ink, -10, -17, 3, 3)
    oval(c, '#ff4735', -10, -17, 2, 2)
    box(c, '#ffa358', -11, -18, 2)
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
  if (!portrait && t % 3.7 < 0.125) {
    for (const x of [11, 22]) {
      box(c, fur, x, 8, 5, 5)
      box(c, ink, x, 11, 5)
    }
  }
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

export function friend(c, kind, t) {
  const hop = Math.round(Math.max(0, Math.sin(t * 3) - 0.62) * 19)
  c.save()
  c.translate(0, -hop)
  if (kind === 'frog') {
    frog(c, -8, -13, { ...palette, l: '#82de44', s: '#d9ff74', g: '#339455', r: '#6fc537' })
  } else if (kind === 'bird') {
    poly(c, ink, [3, -7, 14, -11, 11, -4, 5, -3])
    oval(c, ink, 0, -7, 8, 7)
    oval(c, '#3173bc', 0, -7, 7, 6)
    oval(c, '#5ee0ef', -1, -9, 6, 4)
    oval(c, light, -2, -4, 5, 3)
    box(c, ink, -5, -10, 2, 3)
    box(c, '#ffaf27', -10, -7, 4, 2)
    oval(c, '#3ba4ed', 4, -6 - hop, 4, 3)
  } else {
    const bunny = kind === 'bunny',
      color = bunny ? '#fff0cd' : '#9b9aa7'
    if (!bunny) {
      oval(c, ink, 10, -6, 7, 4)
      for (let i = 0; i < 4; i++) box(c, i % 2 ? color : dark, 4 + i * 3, -9, 3, 7)
    }
    for (const x of [-5, 5]) {
      oval(c, ink, x, -17, 3, bunny ? 8 : 3)
      oval(c, color, x, -17, 2, bunny ? 7 : 2)
      if (bunny) box(c, '#ff9ba1', x, -22, 1, 7)
    }
    oval(c, ink, 0, -7, 8, 7)
    oval(c, color, 0, -7, 7, 6)
    oval(c, ink, 0, -12, 10, 7)
    oval(c, color, 0, -12, 9, 6)
    if (!bunny) box(c, '#564459', -9, -15, 19, 6)
    for (const x of [-5, 4]) {
      box(c, ink, x, -14, 2, 3)
      box(c, '#ff9390', x - 1, -10, 3)
    }
    oval(c, light, 0, -9, 3, 2)
    box(c, bunny ? '#ff8486' : ink, -1, -11, 3, 2)
  }
  c.restore()
}

export function foe(c, bee, t) {
  for (const x of [-1, 1]) {
    if (bee) {
      oval(c, ink, x * 6, -9, 4, 5)
      oval(c, '#dbfff8', x * 6, -9, 3, Math.round(3 + Math.sin(t * 38)))
    } else {
      const y = -6 + Math.round(2 * Math.sin(t * 6 + x))
      box(c, ink, x * 9 - 1, -2, 3, 7)
      oval(c, ink, x * 12, y, 4, 5)
      oval(c, '#ef3e48', x * 12, y, 3, 4)
      box(c, ink, x * 12, y - 5, 1, 4)
      box(c, ink, x * 6 - 2, 6, 5, 3)
    }
  }
  oval(c, ink, 0, 0, 10, 7)
  oval(c, bee ? '#ffb825' : '#ed4146', 0, 0, 9, 6)
  if (bee) box(c, ink, -9, -3, 3, 7)
  oval(c, bee ? '#ffdc41' : '#ff7351', 0, -2, 8, 3)
  for (const x of [-1, 1]) {
    box(c, ink, x * 4 - 1, -1, 3, 4)
    box(c, ink, x * 5 - 2, -3, 4, 2)
    box(c, ink, x * 3 - 1, -2, 3, 2)
  }
}
