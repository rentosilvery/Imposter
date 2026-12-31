import type { Round } from './engine'

export interface Saved {
  players: number
  /** By player position. May be shorter or longer than `players`; blank means unnamed. */
  names: string[]
  used: string[]
  round: Round | null
}

const KEY = 'imposter.v1'

export function load(): Saved {
  const fresh: Saved = { players: 5, names: [], used: [], round: null }
  try {
    const saved: Saved = { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    // Never reopen the app with someone's word on screen.
    if (saved.round?.phase === 'show') saved.round = { ...saved.round, phase: 'pass' }
    return saved
  } catch {
    return fresh
  }
}

export function save(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // Storage is full or blocked: the game still works, it just won't survive a reload.
  }
}
