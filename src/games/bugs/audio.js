import { run, tone } from '../synth'

/* Sounds for Bug Bounty, by game event. */
export const SOUNDS = {
  shot: () => tone(1100, 180, 0.11, { type: 'sawtooth', vol: 0.045 }),
  squash: () => {
    tone(240, 60, 0.16, { vol: 0.06 })
    tone(900, 1500, 0.08, { type: 'triangle', vol: 0.05, delay: 0.03 })
  },
  dent: () => tone(500, 380, 0.07, { type: 'triangle', vol: 0.09 }),
  empty: () => tone(170, 150, 0.04, { vol: 0.04 }),
  reload: () => tone(260, 420, 0.1, { type: 'triangle', vol: 0.06 }),
  loaded: () => tone(620, 640, 0.07, { type: 'triangle', vol: 0.07 }),
  bite: () => tone(190, 45, 0.5, { type: 'sawtooth', vol: 0.08 }),
  friendly: () => run([310, 220], 0.12, { type: 'square', vol: 0.05 }),
  delivered: () => run([784, 1047], 0.07),
  charged: () => run([440, 554, 659, 880], 0.06),
  pulse: () => tone(60, 1400, 0.45, { type: 'sine', vol: 0.12 }),
  wave: () => run([330, 440, 554], 0.09),
  clear: () => run([523, 659, 784, 1047], 0.08),
  over: () => run([392, 311, 233, 156], 0.18),
}
