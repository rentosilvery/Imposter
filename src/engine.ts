export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 20

/** pass: hand the phone over. show: the word is open. play: everyone has seen it. result: imposter revealed. */
export type Phase = 'pass' | 'show' | 'play' | 'result'

export interface Round {
  players: number
  /** Player indexes count from 0. */
  imposter: number
  starter: number
  word: string
  turn: number
  phase: Phase
}

/** Returns a whole number from 0 to max - 1. */
export type Random = (max: number) => number

export const secureRandom: Random = (max) => {
  // Drop values past the last full multiple of max so every result is equally likely.
  const limit = Math.floor(2 ** 32 / max) * max
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return buf[0] % max
}

export const clampPlayers = (n: number) => Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(n)))

/** A blank or missing name falls back to the player's number. */
export const playerName = (names: string[], i: number) => names[i]?.trim() || `Player ${i + 1}`

/** Picks a word not in `used`. Once every word is used, starts over, avoiding only the latest one. */
export function pickWord(words: string[], used: string[], random: Random = secureRandom) {
  let seen = used
  let pool = words.filter((w) => !seen.includes(w))
  if (pool.length === 0) {
    seen = used.slice(-1)
    pool = words.filter((w) => !seen.includes(w))
  }
  const word = pool[random(pool.length)]
  return { word, used: [...seen, word] }
}

export function newRound(players: number, word: string, random: Random = secureRandom): Round {
  return { players, word, imposter: random(players), starter: random(players), turn: 0, phase: 'pass' }
}

export const open = (r: Round): Round => (r.phase === 'pass' ? { ...r, phase: 'show' } : r)

export function close(r: Round): Round {
  if (r.phase !== 'show') return r
  return r.turn + 1 < r.players ? { ...r, turn: r.turn + 1, phase: 'pass' } : { ...r, phase: 'play' }
}

export const reveal = (r: Round): Round => (r.phase === 'play' ? { ...r, phase: 'result' } : r)
