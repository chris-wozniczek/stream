import { cpSync, mkdirSync } from 'node:fs'

const dist = process.env.STREAM_DIST || 'dist'
mkdirSync(dist, { recursive: true })
for (const file of [
  'index.html',
  'style.css',
  'art',
  'main.js',
  'game.js',
  'scene.js',
  'audio.js',
  'controls.js',
  'cast.js',
  'pixels.js',
  'islands.js',
  'scenery.js',
  'showcase',
])
  cpSync(file, dist + '/' + file, { recursive: true })
