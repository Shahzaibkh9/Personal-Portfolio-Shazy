/* Aim settings, remembered in this browser. speed 1 = exactly the computer's own mouse speed. */
const KEY = 'bug-bounty-aim'
export const DEFAULTS = { speed: 1, size: 1 }
export const LIMITS = { speed: [0.4, 2.5], size: [0.6, 1.8] }

const clean = (name, v) => {
  const [lo, hi] = LIMITS[name]
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : DEFAULTS[name]
}

export function loadAim() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {}
    return { speed: clean('speed', s.speed), size: clean('size', s.size) }
  } catch (e) {
    return { ...DEFAULTS }
  }
}

export function saveAim(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch (e) {}
}
