import { fish, heart, otter } from '../cast.js'

export function catchFrame(elapsed, reduced) {
  const jumping = !reduced && elapsed < .6
  return {
    height: jumping ? Math.round(22 * Math.sin(Math.PI * elapsed / .6)) : 0,
    caught: (reduced || elapsed >= .14) && elapsed < 1,
  }
}

export function drawPhone(canvas, river, island, t, frame) {
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  c.drawImage(river, 0, 0, 192, 96)
  c.drawImage(island, 36, 50, 120, Math.round(island.height * 120 / island.width))
  c.save()
  c.translate(96, 70 - frame.height)
  otter(c, { facing: 1, floor: frame.height ? -1 : 0, squash: 0 }, t, false, frame.caught ? 'catch' : '')
  c.restore()
  c.save()
  if (frame.caught) {
    for (const x of [52, 128]) {
      c.setTransform(1, 0, 0, 1, x, 24)
      heart(c, true)
    }
  } else {
    c.translate(96, 15)
    fish(c, t)
  }
  c.restore()
}
