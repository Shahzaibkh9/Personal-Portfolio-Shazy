/* Shared synthesized arcade sounds (no audio files). Muting applies to every game. */
let ctx = null

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function tone(from, to, dur, { type = 'square', vol = 0.05, delay = 0 } = {}) {
  const a = ac()
  if (!a) return
  const t = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export const run = (notes, gap, opt) => notes.forEach((n, i) => tone(n, n, 0.16, { type: 'triangle', vol: 0.07, delay: i * gap, ...opt }))

export const sound = {
  muted: false,
  play(bank, type, data) {
    if (!this.muted && bank[type]) bank[type](data)
  },
}
