import { box, oval, poly, random, gradient, shine, surface } from './pixels.js'
import { water } from './game.js'

const palettes = [
  {
    sky: ['#2365ca', '#46b6f4', '#9adeef', '#fff1bb'],
    cloud: ['#77c7e7', '#b9edf7', '#fff9df'],
    sun: '#fffde4',
    mountain: ['#82c6db', '#a1dfea', '#d2f7ef', '#fcffef'],
    woods: ['#66b9c8', '#46a4af', '#308b95', '#176978', '#10536a'],
    leaves: ['#0e384b', '#0c5350', '#11805c', '#45ab49', '#8ed742', '#d2ee55'],
    river: ['#9dfbee', '#25c5d4', '#108dc3', '#1459a0', '#082450'],
    mist: '#b5ffef',
    rock: ['#225976', '#2e8091', '#43a79c'],
  },
  {
    sky: ['#964aa6', '#ef7d87', '#ffae73', '#ffe496'],
    cloud: ['#ec7a7c', '#ffb077', '#ffe699'],
    sun: '#fff8c8',
    mountain: ['#b66588', '#d97787', '#ffa383', '#ffd48c'],
    woods: ['#c35f78', '#ac5164', '#8d465e', '#683954', '#482e50'],
    leaves: ['#3c2242', '#702940', '#af3633', '#e64b2c', '#f98129', '#ffd453'],
    river: ['#ffe5a4', '#f68677', '#be546d', '#763e76', '#362956'],
    mist: '#ffd89e',
    rock: ['#67395a', '#924461', '#c75957'],
  },
  {
    sky: ['#18164b', '#36318b', '#7154b1', '#ff94bd'],
    cloud: ['#533f99', '#684dba', '#a873df'],
    sun: '#fff7df',
    mountain: ['#4b418f', '#6356ac', '#8c6ccd', '#c3abff'],
    woods: ['#59429b', '#423084', '#352769', '#231e55', '#131742'],
    leaves: ['#0d1233', '#151a49', '#1c296b', '#314fa0', '#3b97bb', '#62e6e6'],
    river: ['#88fdff', '#548ee7', '#5746ba', '#2d1f79', '#0c0e37'],
    mist: '#8ea5ff',
    rock: ['#242063', '#342f87', '#4558ac'],
  },
]

const tile = 800
const top = 175

function sky(c, p, level, width) {
  const r = random(321)
  box(c, gradient(c, -80, 225, p.sky), 0, -top, width, top + water)
  const x = Math.round(width * 0.57),
    y = 61
  const glow = c.createRadialGradient(x, y, 10, x, y, 116)
  glow.addColorStop(0, p.sun)
  glow.addColorStop(0.34, p.sun + '52')
  glow.addColorStop(1, p.sun + '00')
  box(c, glow, 0, -top, width, top + water)
  oval(c, p.sun, x, y, level === 2 ? 21 : 16)
  if (level === 2) {
    oval(c, '#9581d4', x - 6, y - 6, 17)
    for (let i = 0; i < 125; i++) shine(c, r(0, width), r(-top, 99), r(0, 1))
  }
}

function clouds(c, p) {
  const r = random(428)
  for (const [x, y, size] of [
    [98, 74, 36],
    [220, 85, 20],
    [391, 67, 41],
    [515, 100, 22],
    [687, 61, 60],
    [324, 25, 10],
    [183, 27, 9],
  ]) {
    for (let i = 0; i < 12; i++) {
      const dx = r(-size * 2, size * 2)
      const s = Math.round(((size - Math.abs(dx) * 0.34) * r(5, 10)) / 10)
      oval(c, p.cloud[2], x + dx, y - s / 3, s, Math.round(s * 0.95))
      oval(c, p.cloud[1], x + dx + s / 3, y + s / 8, s, Math.round(s * 0.78))
      oval(c, p.cloud[0], x + dx + s / 3, y + s / 2, s, Math.round(s * 0.6))
    }
    for (let i = 0; i < 9; i++) {
      box(c, p.cloud[r(1, 2)], x + r(-size * 3, size * 2), y + r(-2, 6), r(7, 48), r(1, 3))
    }
  }
}

function mountains(c, p) {
  const r = random(356)
  for (const [x, y, size] of [
    [0, 55, 84],
    [217, 77, 82],
    [292, 92, 64],
    [377, 72, 76],
    [111, 58, 100],
    [558, 68, 83],
    [660, 92, 94],
    [796, 49, 115],
  ]) {
    let jag = 0
    for (let i = -size; i <= size; i++) {
      if (i % 3 === 0) jag = Math.max(-6, Math.min(6, jag + r(-3, 3)))
      const ridge = y + Math.round(Math.abs(i) * 0.83 + jag + Math.sin(i / 6) * 3)
      const snow = y + 13 + Math.round((Math.sin(i * 0.26) + Math.sin(i * 0.71)) * 4 + Math.abs(i) * 0.21)
      const lit = i > jag
      box(c, p.mountain[lit ? 1 : 0], x + i, ridge, 1, 203 - ridge)
      if (ridge < snow) box(c, p.mountain[lit ? 3 : 2], x + i, ridge, 1, snow - ridge)
      if (i % 5 === 0) {
        const len = r(4, 22)
        poly(c, p.mountain[lit ? 0 : 1], [
          x + i,
          ridge + 6,
          x + i + (lit ? len : -len),
          ridge + len + 10,
          x + i + 2,
          ridge + 9,
        ])
      }
    }
  }
}

function pine(c, x, y, h, color, r, shade) {
  const w = Math.ceil(h * 0.15)
  box(c, color, x - h * 0.02, y - h, Math.max(1, 0.04 * h), h)
  for (let j = 0; j < 7; j++) {
    const s = (w * (j + 2)) / 8
    const at = y - h + h * 0.113 * j
    const height = h * 0.25
    for (const side of [-1, 1]) {
      const tip = x + (side * s * r(75, 122)) / 100
      const bottom = at + (height * r(83, 108)) / 100
      poly(c, side === 1 && shade ? shade : color, [
        x,
        at,
        x + (tip - x) * 0.51,
        bottom - h * 0.08,
        tip,
        bottom,
        x,
        bottom - h * 0.032,
      ])
      if (h > 60) {
        for (let k = 0; k < 6; k++) {
          const f = r(2, 10) / 10
          const px = x + f * (tip - x)
          const py = bottom - (1 - f) * h * 0.08
          poly(c, color, [px - 2, py - 3, px + side * 3, py + r(1, 6), px + 2, py - 2])
        }
      }
    }
  }
}

function forest(c, p, layer) {
  const r = random(50 + layer)
  const color = p.woods[layer]
  for (let i = -15; i <= tile + 15; i += r(3, 7) + layer) {
    const hill = (Math.sin(i / 48 + layer * 0.7) + Math.cos(i / 32 + layer * 0.74)) * 10
    const y = Math.round(131 + 19 * layer + hill)
    box(c, color, i, y, 12, water - y)
    pine(c, i, y + 6, r(16, 36) + layer * 5, color, r)
  }
}

function cliffs(c, p) {
  const r = random(4491)
  for (let x = 0; x < tile; ) {
    const w = r(13, 27)
    const y = Math.round(147 + Math.sin(x / 47) * 11 + r(0, 7))
    box(c, p.rock[0], x, y, w, water - y)
    box(c, p.rock[1], x, y, w * 0.56, r(34, 60))
    box(c, p.rock[2], x, y, 3, r(17, 43))
    for (let i = 0; i < 9; i++) {
      const offset = r(0, w)
      box(c, p.rock[r(0, 2)], x + offset, y + r(5, 39), r(1, 3), r(2, 17))
      oval(c, p.woods[2], x + offset, y, r(7, 12), r(7, 11))
      oval(c, p.woods[1], x + offset, y - 5, r(5, 11), r(3, 7))
    }
    if (r(0, 2)) pine(c, x, y, r(23, 50), p.woods[2], r)
    x += w
  }
}

function falls(c, p, x, y, w, t) {
  const r = random(w)
  const h = water - y
  box(c, p.river[2], x - 3, y + 3, w + 6, h - 3)
  box(c, p.river[1], x, y, w, h)
  box(c, p.mist, x + 2, y, w * 0.55, h)
  box(c, p.mist, x - 2, y, w + 4, 4)
  box(c, p.river[0], x + 1, y - 1, w - 2, 3)
  for (let i = 0; i < 10; i++) {
    oval(c, p.mist, x + r(0, w), y + 1, r(1, 4), r(1, 3))
  }
  for (let i = 0; i < w * 1.4; i++) {
    const pos = r(0, w)
    const off = Math.floor((t * r(55, 93) + r(0, h)) % h)
    box(c, [p.mist, p.river[0], p.river[1]][r(0, 2)], x + pos, y + off, r(1, 2), Math.min(h - off, r(3, 21)))
  }
  for (let i = 0; i < 23; i++) {
    const s = 4 + Math.round(2 * Math.cos(i + t * 5))
    oval(c, p.mist, x + r(-6, w + 6), water - s / 2, s + 3, s)
  }
}

// Cluster the sunlit sides of the foliage rather than dithering the whole tree.
function crown(c, x, y, size, colors, r) {
  oval(c, colors[0], x, y, size, Math.round(size * 0.65))
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 18; i++) {
      const dx = r(-size, size)
      const dy = Math.round(((Math.abs(dx) / size) * 0.33 - k * 0.25) * size) + r(-4, 3)
      const s = Math.ceil((size * r(12, 36)) / 100)
      oval(c, colors[k], x + dx, y + dy, s, Math.round(s * 0.67))
      for (let j = 0; j < 7; j++) {
        box(c, colors[k + r(0, 2)], x + dx + r(-s, s), y + dy + r(-s, 1), r(1, 4), r(1, 3))
      }
    }
  }
}

function frame(c, p) {
  const r = random(87)
  for (const [x, h] of [
    [7, 168],
    [51, 152],
    [81, 113],
    [102, 79],
    [358, 100],
    [406, 138],
    [427, 98],
    [474, 180],
    [530, 100],
    [625, 144],
    [765, 143],
  ]) {
    pine(c, x, 211, h, p.woods[3], r, p.woods[2])
  }
  for (const x of [0, 27, 52, 75, 95, 338, 363, 384, 428, 459, 492, 520, 567, 590, 633, 742, 776]) {
    pine(c, x, 223, r(44, 93), p.woods[4], r, p.woods[3])
  }
  for (const [x, side] of [
    [4, 1],
    [482, -1],
    [650, 1],
  ]) {
    c.save()
    c.translate(x, 0)
    c.scale(side, 1)
    poly(
      c,
      p.leaves[0],
      [-42, 224, -19, 102, -37, -30, 8, -50, 22, 52, 84, 9, 66, 44, 19, 81, 14, 133, 38, 199]
    )
    poly(c, p.leaves[1], [-3, 4, 8, 10, 16, 82, 9, 134, 14, 169, 4, 150, 1, 92])
    poly(c, p.leaves[2], [15, 95, 14, 65, 66, 28, 44, 50, 20, 65])
    for (let j = 0; j < 10; j++) {
      const offset = r(18, 98)
      const length = r(33, 100) - Math.floor(offset * 0.23)
      box(c, p.leaves[1], offset, 0, 1, length)
      for (let y = 9; y < length; y += r(2, 8)) {
        const dir = r(0, 1) ? 1 : -1
        box(c, p.leaves[r(1, 3)], offset + dir, y, 2, r(2, 5))
      }
    }
    for (const [dx, y, s] of [
      [6, 172, 37],
      [16, 111, 23],
      [-4, 73, 31],
      [25, 28, 33],
      [59, 9, 32],
      [96, 3, 22],
      [9, -15, 65],
      [71, -34, 39],
      [5, -91, 81],
      [126, -115, 43],
      [166, -147, 57],
    ]) {
      crown(c, dx, y, s, p.leaves, r)
    }
    c.restore()
  }
  for (let i = 0; i < 50; i++) {
    crown(c, r(0, tile), r(205, 225), r(8, 21), p.leaves, r)
  }
}

function light(c, p, level, width) {
  const x = Math.round(width * 0.57)
  const tint = ['#fff6b4', '#ffce76', '#b6caff'][level]
  const rays = gradient(c, 60, water - 60, [tint + '00', tint + '42', tint + '00'])
  for (const [dx, w] of [
    [-162, 19],
    [-138, 6],
    [-88, 48],
    [-29, 11],
    [37, 24],
    [67, 7],
    [132, 34],
  ]) {
    poly(c, rays, [x + dx * 0.15, 60, x + (dx + w) * 0.15, 60, x + dx + w, water, x + dx, water])
  }
  const shade = c.createLinearGradient(0, 0, width, 0)
  for (const [at, a] of [
    [0, '47'],
    [0.25, '00'],
    [0.75, '00'],
    [1, '47'],
  ]) {
    shade.addColorStop(at, p.leaves[0] + a)
  }
  box(c, shade, 0, -top, width, water + top)
}

function stream(c, p, w, height, t, cam, level) {
  const depth = height - water
  box(c, gradient(c, water, Math.max(94, depth), p.river), 0, water, w, depth)
  if (depth > 85) {
    for (let i = 0; i < 11; i++) {
      const x = (i * 77 - cam * 0.12 + 800) % 800
      c.globalAlpha = 0.05 + 0.02 * Math.sin(t + i)
      poly(c, p.mist, [x, water, x + 28, water, x - 61, height, x - 132, height])
    }
    c.globalAlpha = 0.6
    for (let i = 0; i < 28; i++) {
      const x = (i * 97 + Math.sin(t + i) * 4 - cam * 0.7 + 8000) % 800
      if (x > w) continue
      const y = height - ((i * 59 + t * 15) % depth)
      if (y < water + 24) continue
      oval(c, p.mist, x, y, 2)
      oval(c, p.river[2], x, y, 1)
      box(c, '#fff', x - 1, y - 1)
    }
    for (let i = 0; i < 12; i++) {
      const school = Math.floor(i / 4)
      const x = ((school * 241 + (i % 4) * 23 + t * (24 + school * 3) - cam * 0.61 + 8000) % 800) - 20
      const y = water + depth * (0.33 + school * 0.22) + Math.sin(i + t * 2) * 5 + (i % 3) * 6
      if (x > w) continue
      const tail = 2 + Math.round(Math.sin(t * 8 + i))
      oval(c, p.river[4], x, y, 6, 3)
      poly(c, p.river[4], [x - 4, y, x - 10, y - tail, x - 10, y + tail])
      box(c, p.mist, x + 3, y - 1)
    }
    c.globalAlpha = 1
  }
  const r = random(424)
  for (let j = 0; j < 220; j++) {
    const x = (r(0, 799) + t * r(2, 12) - cam * 0.85 + 8000) % 800
    if (x > w) continue
    const y = r(0, 62)
    c.globalAlpha = 0.15 + 0.15 * Math.sin(j + t * 2)
    box(c, p.river[y > 26 ? 3 : 1], x, water + y, r(6, 50), r(1, 4))
  }
  c.globalAlpha = 1
  // Broken streaks of light beneath the sun or moon, independent of camera scroll.
  const tint = ['#fff9c2', '#ffe6af', '#d3dcff'][level]
  for (let i = 0; i < 35; i++) {
    const y = i * 2
    const x = w * 0.57 + Math.sin(i * 71) * (8 + y * 0.53) + Math.sin(t * 2 + i) * 4
    c.globalAlpha = (1 - y / 70) * (0.46 + 0.28 * Math.sin(t * 3 + i))
    box(c, tint, x - 7, water + y, 14 + Math.sin(i + t * 2) * 9)
  }
  c.globalAlpha = 1
  for (let j = 0; j < 145; j++) {
    const x = (r(0, 799) + t * 8 - cam + 8000) % 800
    const y = r(0, 37)
    if (x > w || Math.sin(t * 2.3 + j) < -0.3) continue
    box(c, y < 15 ? p.river[0] : p.river[1], x, water + y, r(2, 12))
    if (Math.sin(t * 2.3 + j) > 0.92) shine(c, x, water + y, 2)
  }
}

export function landscape(level) {
  const p = palettes[level]
  let sunlight
  const layer = (draw, w = tile) =>
    surface(w, water + top + 12, (c) => {
      c.translate(0, top)
      draw(c, p)
    })
  let backdrop
  const cloudsLayer = layer(clouds)
  const peaks = layer(mountains)
  const far = layer((c) => forest(c, p, 0))
  const middle = layer((c) => {
    forest(c, p, 1)
    cliffs(c, p)
  })
  const near = layer(frame)
  return (c, cam, t, height, width) => {
    // Only the sky depends on viewport size. Keep the expensive tiled layers.
    if (backdrop?.width !== width) backdrop = layer((c) => sky(c, p, level, width), width)
    const repeat = (img, offset) => {
      for (let x = -Math.floor(offset % tile); x < width; x += tile) c.drawImage(img, x, -top)
    }
    c.drawImage(backdrop, 0, -top)
    repeat(cloudsLayer, cam * 0.04 + t * 1.4)
    repeat(peaks, cam * 0.09)
    repeat(far, cam * 0.16)
    repeat(middle, cam * 0.29)
    for (const [x, y, w] of [
      [177, 140, 28],
      [210, 145, 9],
      [324, 149, 18],
      [539, 143, 34],
      [720, 146, 25],
    ]) {
      const sx = ((x - Math.round(cam * 0.29) + tile + 50) % tile) - 50
      if (sx < width) falls(c, p, sx, y, w, t)
    }
    box(c, gradient(c, 100, 117, [p.woods[3] + '18', p.mist + '1a', p.mist + '92']), 0, 100, width, 120)
    repeat(near, cam * 0.55)
    if (sunlight?.width !== width) sunlight = layer((c) => light(c, p, level, width), width)
    c.drawImage(sunlight, 0, -top)
    stream(c, p, width, height, t, cam, level)
  }
}

export function foreground(level) {
  const p = palettes[level]
  const r = random(70)
  return surface(tile, 240, (c) => {
    box(c, p.leaves[0], 0, 68, tile, 172)
    for (let i = 0; i < 95; i++) {
      const x = r(0, tile)
      const y = 53 + Math.round(12 * Math.sin(x / 43))
      const colors = [p.leaves[0], p.leaves[0], p.leaves[0], p.leaves[1], p.leaves[1], p.leaves[2]]
      crown(c, x, y, r(9, 26), colors, r)
      box(c, p.leaves[0], x - 18, y + 9, 36, 200)
      for (let j = 0; j < 6; j++) {
        const dx = r(-12, 12)
        poly(c, p.leaves[r(0, 1)], [x, y, x + dx, y - r(18, 41), x + 5, y])
      }
    }
  })
}
