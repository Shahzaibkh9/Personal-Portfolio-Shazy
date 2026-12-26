import { run, tone } from '../synth'

/* Sounds for Nebula Breach, by table event. */
export const SOUNDS = {
  flip: () => tone(150, 60, 0.06, { vol: 0.05 }),
  launch: (p) => tone(90, 300 + 500 * p, 0.35, { type: 'sawtooth', vol: 0.05 }),
  bumper: (i) => tone(420 + i * 130, 900 + i * 130, 0.1, { vol: 0.05 }),
  sling: () => tone(320, 120, 0.09, { vol: 0.05 }),
  spin: () => tone(1500, 1100, 0.03, { type: 'triangle', vol: 0.04 }),
  letter: (i) => tone(520 + i * 90, 520 + i * 90, 0.18, { type: 'triangle', vol: 0.08 }),
  shield: () => tone(300, 600, 0.14, { type: 'triangle', vol: 0.08 }),
  lane: () => tone(780, 1170, 0.16, { type: 'triangle', vol: 0.07 }),
  vault: () => tone(700, 90, 0.7, { type: 'sine', vol: 0.12 }),
  eject: () => tone(120, 800, 0.2, { type: 'sawtooth', vol: 0.05 }),
  decrypted: () => run([523, 659, 880, 1175], 0.08),
  firewall: () => run([392, 523, 784], 0.09),
  overclock: () => run([587, 740, 988], 0.07),
  breach: () => run([220, 330, 440, 660, 880, 1320], 0.09, { type: 'square', vol: 0.05 }),
  extra: () => run([660, 880, 660, 880, 1320], 0.09),
  saved: () => run([440, 660], 0.1),
  drain: () => tone(330, 55, 0.8, { type: 'sawtooth', vol: 0.05 }),
  tilt: () => tone(110, 45, 0.9, { vol: 0.08 }),
  over: () => run([440, 349, 262, 175], 0.18),
}
