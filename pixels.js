// All art uses integer coordinates on the same low-resolution grid.
export function random(seed) {
  return (a, b) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + Math.floor(((b - a + 1) * seed) / 4294967296)
  }
}

export function surface(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  return canvas
}

export function box(c, color, x, y, w = 1, h = 1) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export function oval(c, color, x, y, rx, ry = rx) {
  c.fillStyle = color
  for (let iy = -ry; iy <= ry; iy++) {
    const dx = Math.floor(Math.sqrt(1 - (iy / (ry + 0.25)) ** 2) * (rx + 0.45))
    c.fillRect(Math.round(x) - dx, Math.round(y + iy), 2 * dx + 1, 1)
  }
}

export function poly(c, color, pts) {
  let min = Infinity,
    max = -Infinity
  for (let i = 1; i < pts.length; i += 2) {
    min = Math.min(min, pts[i])
    max = Math.max(max, pts[i])
  }
  c.fillStyle = color
  for (let y = Math.ceil(min); y < max; y++) {
    const cuts = []
    for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
      const y1 = pts[i + 1],
        y2 = pts[j + 1]
      if (y1 > y !== y2 > y) {
        cuts.push(Math.round(pts[i] + ((pts[j] - pts[i]) * (y - y1)) / (y2 - y1)))
      }
    }
    cuts.sort((a, b) => a - b)
    for (let i = 0; i < cuts.length; i += 2) c.fillRect(cuts[i], y, cuts[i + 1] - cuts[i], 1)
  }
}

export function gradient(c, y, h, colors) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function shine(c, x, y, size = 2, color = '#ffffda') {
  box(c, color, x - size, y, size * 2 + 1)
  box(c, color, x, y - size, 1, size * 2 + 1)
  if (size >= 3) box(c, color, x - 1, y - 1, 3, 3)
}
