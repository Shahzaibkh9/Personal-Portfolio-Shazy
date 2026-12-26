/* Best scores, kept in this browser. `game` is the game's address name, e.g. "nebula-breach". */
const key = (game) => `${game}-best`

export function bestScore(game) {
  try {
    return Number(localStorage.getItem(key(game))) || 0
  } catch (e) {
    return 0
  }
}

/** Stores the score if it beats the record; returns whether it did. */
export function saveBest(game, score) {
  if (score <= bestScore(game)) return false
  try {
    localStorage.setItem(key(game), String(score))
  } catch (e) {}
  return true
}
