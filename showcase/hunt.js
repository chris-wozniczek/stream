import { courses } from '../game.js'

export const fishPerRiver = 4

export class Hunt {
  level = 0
  total = courses.length * fishPerRiver
  caught = new Set()

  turn(direction) {
    this.level = (this.level + direction + courses.length) % courses.length
  }

  has(index) {
    return this.caught.has(this.level * fishPerRiver + index)
  }

  collect(index) {
    this.caught.add(this.level * fishPerRiver + index)
  }

  get complete() {
    return this.caught.size === this.total
  }

  get hint() {
    if (this.complete) return 'All fish caught! The crown is yours.'
    const left = Array.from({ length: fishPerRiver }, (_, i) => !this.has(i)).filter(Boolean).length
    return left ? 'Tap the golden fish! ' + left + ' left here.' : 'All caught here! Try another river.'
  }
}
