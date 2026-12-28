// Each physical key or pointer owns its hold, even on the same button.
export function controls(buttons, press) {
  const sources = new Map()
  function has(key) {
    for (const held of sources.values()) if (held === key) return true
    return false
  }
  function paint() {
    for (const button of buttons) button.classList.toggle('pressed', has(button.dataset.key))
  }
  function clear() {
    sources.clear()
    paint()
  }
  function input(source, key) {
    if (sources.get(source) === key) return
    const first = key && !has(key)
    if (key) sources.set(source, key)
    else sources.delete(source)
    paint()
    if (first) press(key)
  }

  for (const b of buttons) {
    const key = b.dataset.key
    b.onkeydown = b.onkeyup = (e) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) input(e.code, e.type === 'keydown' ? key : undefined)
    }
    b.onblur = () => {
      for (const code of ['Space', 'Enter']) if (sources.get(code) === key) input(code)
    }
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      input(e.pointerId, key)
    }
    if (key === 'left' || key === 'right') {
      b.onpointermove = (e) => {
        if (!sources.has(e.pointerId)) return
        const over = document.elementFromPoint(e.clientX, e.clientY)?.dataset.key
        if (over === 'left' || over === 'right') input(e.pointerId, over)
      }
    }
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = (e) => input(e.pointerId)
  }
  return { has, clear, input }
}
