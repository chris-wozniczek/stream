import { box, oval, poly, random, surface } from './pixels.js'
import { water } from './game.js'

const grass = [
  ['#093e49', '#137255', '#38a438', '#87ce29', '#c6f33c', '#f5ff90'],
  ['#5c2842', '#963537', '#c6511d', '#f1881b', '#ffc629', '#fff58f'],
  ['#191642', '#243660', '#206894', '#2dafa4', '#58eed7', '#b0ffce'],
]
const rock = [
  ['#151a36', '#272442', '#403456', '#5d4762', '#896064', '#b78368'],
  ['#2b1935', '#42203c', '#613044', '#83434b', '#b35b4c', '#d58255'],
  ['#0f102c', '#1c1643', '#29205d', '#3c327c', '#524892', '#6c67b6'],
]

function flowers(c, r, x, y, g) {
  const s = r(4, 10)
  const a = ['#ff498a', '#ffb321', '#ffffff', '#ff7e37'][r(0, 3)]
  box(c, g[1], x, y - s, 1, s)
  box(c, g[3], x - 2, y - 3, 2, 2)
  box(c, g[4], x + 1, y - 4, 2)
  box(c, a, x - 1, y - s - 2, 3, 5)
  box(c, a, x - 2, y - s - 1, 5, 3)
  box(c, '#ffe65a', x - 1, y - s - 1, 2, 2)
}

function turf(c, w, r, g) {
  for (let i = 2; i < w - 2; i += 1) {
    const h = r(0, 4)
    const dx = r(-3, 3)
    poly(c, g[r(2, 4)], [i - 1, 1, i + dx, -h, i + 2, 1])
  }
  for (let i = 8; i < w - 6; i += r(16, 47)) {
    const size = r(5, 11)
    for (let j = 0; j < size + 2; j++) {
      const dx = r(-size, size),
        h = r(3, size + 2)
      poly(c, g[r(1, 3)], [i - 2, 1, i + dx, -h, i + 2, 1])
    }
    for (let j = 0; j < r(1, 4); j++) flowers(c, r, i + r(-7, 7), -1, g)
  }
  box(c, g[0], -1, 2, w + 2, 7)
  for (let x = 0; x < w; x += 3) {
    const end = r(5, 9)
    box(c, g[1], x, 3, 4, end - 2)
    box(c, g[2], x, 2, 3, r(2, 6))
    box(c, g[3], x, 1, 4, r(2, 4))
    box(c, g[4], x, 0, 3, r(1, 3))
    box(c, g[r(3, 5)], x, 0, r(1, 3))
    if (r(0, 6) === 0) {
      const length = r(3, 21)
      box(c, g[1], x, 4, 2, length)
      for (let j = 4; j < length + 4; j += r(2, 4)) {
        const dx = r(0, 1) ? -2 : 1
        box(c, g[r(1, 3)], x + dx, j, 3, 2)
        box(c, g[2], x + dx, j + 2)
      }
    }
  }
}

function stone(c, w, h, r, colors) {
  box(c, colors[0], 1, 3, w - 2, h)
  for (let y = 4; y < h; y += 11) {
    for (let x = 1; x < w - 4; ) {
      const size = Math.min(w - x - 1, r(12, 26))
      const shade = y < 17 ? 1 : r(1, 3)
      const cut = r(2, 5)
      poly(c, colors[shade], [
        x,
        y + cut,
        x + cut,
        y,
        x + size - 3,
        y,
        x + size,
        y + 3,
        x + size,
        y + 8,
        x + size - 3,
        y + 11,
        x + cut,
        y + 11,
        x,
        y + 8,
      ])
      poly(c, colors[shade + 1], [
        x,
        y + cut,
        x + cut,
        y,
        x + size - 3,
        y,
        x + size - 1,
        y + 2,
        x + cut + 3,
        y + 2,
        x + cut,
        y + 5,
        x,
        y + 7,
      ])
      box(c, colors[shade + 2], x + cut, y, r(2, 6), 1)
      box(c, colors[shade - 1], x + cut + 1, y + 8, r(1, 5), 2)
      x += size
    }
  }
  box(c, '#1510334a', 0, h * 0.7, w, h * 0.3 + 2)
  box(c, '#16102e50', 1, 5, w - 2, 7)
}

const wood = ['#311932', '#6f3230', '#a04e2b', '#d77a33', '#fcad48', '#ffdb79']

export function islandArt(island, level) {
  const { x, y, w, feature } = island
  const r = random(921 + x)
  const h = water - y
  return surface(w + 18, h + 48, (c) => {
    c.translate(9, 32)
    if (feature === 'log') {
      oval(c, wood[0], w / 2, 6, Math.floor(w / 2), 7)
      box(c, wood[0], 4, 0, w - 8, 14)
      box(c, wood[2], 5, 1, w - 10, 12)
      box(c, wood[3], 5, 1, w - 10, 6)
      box(c, wood[4], 6, 1, w - 12, 2)
      for (let i = 0; i < 20; i++) box(c, wood[r(1, 3)], r(6, w - 16), r(4, 12), r(2, 9))
      for (let i = 0; i < 4; i++) oval(c, wood[[0, 4, 2, 4][i]], 6, 6, 5 - i, 7 - i * 2)
      return
    }
    c.save()
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    stone(c, w, h, r, rock[level])
    c.restore()
    turf(c, w, r, grass[level])
    if (feature === 'sign') {
      c.translate(w - 27, -1)
      box(c, wood[0], -3, -20, 6, 21)
      box(c, wood[3], -2, -11, 3, 11)
      box(c, wood[0], -14, -27, 28, 18)
      box(c, wood[2], -13, -26, 26, 16)
      box(c, wood[3], -12, -26, 24, 14)
      box(c, wood[5], -12, -26, 24)
      box(c, wood[2], -12, -18, 24)
      box(c, '#fff2b1', -7, -19, 14, 3)
      poly(c, '#fff2b1', [1, -24, 9, -18, 1, -11])
    }
  })
}

export function marker(c, finish, active, t) {
  const h = finish ? 59 : 42
  box(c, wood[0], -2, -h, 5, h)
  box(c, wood[4], -1, -h, 2, h)
  oval(c, wood[0], 0, -h, 4)
  oval(c, '#ffd742', 0, -h, 3)
  for (let i = 0; i < 25; i++) {
    const y = Math.round(-h + 4 + Math.sin(t * 5 + i * 0.22) * 2)
    const n = i > 17 ? i - 17 : 0
    box(c, wood[0], i + 2, y + n, 1, 17 - 2 * n)
    if (finish) {
      for (let j = 0; j < 3; j++) {
        box(c, (j + Math.floor(i / 5)) % 2 ? '#fff6d9' : '#4d305a', i + 2, y + 1 + j * 5, 1, 5)
      }
    } else {
      box(c, active ? '#58f29c' : '#ff4840', i + 2, y + 1 + n, 1, 15 - 2 * n)
    }
  }
}

export function spring(c, bounce) {
  const y = bounce < 0.2 ? -4 : -9
  box(c, wood[0], -6, -8, 13, 8)
  box(c, '#ffe0aa', -4, -7, 9, 7)
  oval(c, wood[0], 0, y, 16, 7)
  oval(c, '#cc2450', 0, y, 15, 6)
  oval(c, '#ff5053', 0, y - 2, 13, 4)
  for (const x of [-10, 0, 10]) oval(c, '#fff9cc', x, y - 2, 3, 2)
}
