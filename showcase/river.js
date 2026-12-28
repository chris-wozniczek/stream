import { landscape, foreground } from '../scenery.js'
import { islandArt } from '../islands.js'
import { box, random, shine } from '../pixels.js'
import { water, clamp } from '../game.js'

const sceneWidth = 486
const waterline = 0.7
const turfOffset = 32

export function river(canvas, island, level) {
  const c = canvas.getContext('2d')
  const backdrop = landscape(level, sceneWidth)
  const bushes = foreground(level)
  const r = random(214)
  const leaves = Array.from({ length: 32 }, () => ({
    x: r(0, sceneWidth),
    y: r(0, water),
    speed: r(4, 12),
  }))
  const colors = [
    ['#619f23', '#d5fb53'],
    ['#f24f27', '#ffdf46'],
    ['#6cdfff', '#fbffbf'],
  ][level]

  function resize() {
    const ratio = canvas.clientWidth / canvas.clientHeight
    canvas.width = Math.round(clamp(ratio * 340, 254, sceneWidth))
    canvas.height = Math.round(clamp(canvas.width / ratio, 312, 490))
    // Keep the turf under the cast and extend the rock down to the water.
    const rockHeight = canvas.clientHeight * waterline - island.parentElement.offsetTop
    const depth = Math.round((rockHeight * island.width) / island.clientWidth)
    const art = islandArt({ x: 60, w: 174, y: water - depth }, level)
    island.height = art.height
    island.style.transform = 'translateY(-' + (100 * turfOffset) / art.height + '%)'
    const stone = island.getContext('2d')
    stone.drawImage(art, 0, 0)
    box(stone, '#162141', 8, depth + turfOffset - 1, 176, 2)
    box(stone, '#c1fffc', 8, depth + turfOffset + 1, 176)
  }

  function draw(t, mouse) {
    const { width, height } = canvas
    const offset = Math.round(height * waterline) - water
    const left = Math.round((sceneWidth - width) / 2)
    c.setTransform(1, 0, 0, 1, -left, offset)
    backdrop(c, 12 + mouse * 12, t, height - offset)
    for (const leaf of leaves) {
      const x = (leaf.x + t * leaf.speed + 9 * Math.sin(t + leaf.y)) % sceneWidth
      const y = ((leaf.y + t * leaf.speed * 0.7) % (water + offset)) - offset
      if (level === 2) {
        shine(c, x, y, Math.round(1 + Math.sin(t * 2 + leaf.x)), colors[1])
      } else {
        box(c, colors[0], x, y, 3, 2)
        box(c, colors[1], x + Math.round(Math.cos(leaf.x + t * 2)), y, 3)
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = false
    for (const side of [0, 1]) {
      c.save()
      if (side) {
        c.translate(width, 0)
        c.scale(-1, 1)
      }
      c.rotate(0.3)
      c.drawImage(bushes, Math.round(mouse * (side ? 4 : -4)), height - 84)
      c.restore()
    }
  }
  return { resize, draw }
}
