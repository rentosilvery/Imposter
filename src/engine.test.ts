import { describe, expect, it } from 'vitest'
import { clampPlayers, close, newRound, open, pickWord, playerName, reveal, secureRandom } from './engine'
import { WORDS } from './words'

describe('words', () => {
  it('are one or two words, with no duplicates', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(500)
    for (const w of WORDS) expect(w).toMatch(/^\S+( \S+)?$/)
    const lower = WORDS.map((w) => w.toLowerCase())
    expect(lower.filter((w, i) => lower.indexOf(w) !== i)).toEqual([])
  })
})

describe('pickWord', () => {
  it('uses every word before repeating, and never repeats back to back', () => {
    const words = ['a', 'b', 'c']
    let used: string[] = []
    const picked: string[] = []
    for (let i = 0; i < 30; i++) {
      const next = pickWord(words, used)
      used = next.used
      picked.push(next.word)
    }
    expect(new Set(picked.slice(0, 3)).size).toBe(3)
    for (let i = 1; i < picked.length; i++) expect(picked[i]).not.toBe(picked[i - 1])
  })
})

describe('round', () => {
  it('shows each player once, then goes to play and result', () => {
    let r = newRound(4, 'Pizza')
    let imposters = 0
    for (let i = 0; i < 4; i++) {
      expect(r).toMatchObject({ phase: 'pass', turn: i })
      r = open(r)
      expect(r.phase).toBe('show')
      if (r.turn === r.imposter) imposters++
      r = close(r)
    }
    expect(imposters).toBe(1)
    expect(r.phase).toBe('play')
    expect(reveal(r).phase).toBe('result')
  })

  it('ignores actions that do not fit the phase', () => {
    const r = newRound(3, 'Pizza')
    expect(close(r)).toBe(r)
    expect(reveal(r)).toBe(r)
  })

  it('picks every player as imposter about equally often', () => {
    const counts = [0, 0, 0, 0, 0]
    for (let i = 0; i < 10000; i++) counts[newRound(5, 'x', secureRandom).imposter]++
    for (const c of counts) expect(Math.abs(c - 2000)).toBeLessThan(300)
  })

  it('uses the player number when a name is blank', () => {
    const names = [' Anna ', '  ']
    expect([0, 1, 2].map((i) => playerName(names, i))).toEqual(['Anna', 'Player 2', 'Player 3'])
  })

  it('keeps the player count in range', () => {
    expect([clampPlayers(1), clampPlayers(7), clampPlayers(99)]).toEqual([3, 7, 20])
  })
})
