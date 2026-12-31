import { useEffect, useState } from 'react'
import { MAX_PLAYERS, MIN_PLAYERS, clampPlayers, close, newRound, open, pickWord, reveal, type Round } from './engine'
import { needsHomeScreenLaunch, useOffline } from './offline'
import { load, save } from './storage'
import { WORDS } from './words'

const OFFLINE_TEXT = {
  saving: 'Saving for offline play…',
  ready: needsHomeScreenLaunch
    ? 'Ready offline in Safari. If you add it to your Home Screen, open it there once while online.'
    : 'Ready to play offline',
  failed: 'Offline play needs Safari or Chrome',
}

/** Main button. Briefly ignores taps when it appears, so a double tap can't open the next player's word. */
function Action({ label, onClick }: { label: string; onClick: () => void }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500)
    return () => clearTimeout(t)
  }, [])
  return (
    <button className="action" onClick={() => ready && onClick()}>
      {label}
    </button>
  )
}

export default function App() {
  const [state, setState] = useState(load)
  const { players, round } = state
  const offline = useOffline()

  useEffect(() => save(state), [state])

  const setPlayers = (n: number) => setState({ ...state, players: clampPlayers(n) })
  const setRound = (r: Round | null) => setState({ ...state, round: r })
  const start = () => {
    const { word, used } = pickWord(WORDS, state.used)
    setState({ players, used, round: newRound(players, word) })
  }

  if (!round) {
    return (
      <main className="screen">
        <h1>Imposter</h1>
        <div className="middle">
          <p className="label">Players</p>
          <div className="stepper">
            <button aria-label="Fewer players" disabled={players <= MIN_PLAYERS} onClick={() => setPlayers(players - 1)}>
              −
            </button>
            <output className="count">{players}</output>
            <button aria-label="More players" disabled={players >= MAX_PLAYERS} onClick={() => setPlayers(players + 1)}>
              +
            </button>
          </div>
          <p className="note">Everyone sees the same word, except one imposter. Take turns giving a clue, then vote.</p>
        </div>
        <p className="offline" role="status">{OFFLINE_TEXT[offline]}</p>
        <Action label="Start" onClick={start} />
      </main>
    )
  }

  const name = `Player ${round.turn + 1}`
  const quit = () => {
    if (confirm('End this round?')) setRound(null)
  }

  return (
    <main className="screen">
      <header>
        <span>{round.phase === 'pass' || round.phase === 'show' ? `${round.turn + 1} of ${round.players}` : ''}</span>
        {round.phase !== 'result' && <button onClick={quit}>End round</button>}
      </header>

      {round.phase === 'pass' && (
        <>
          <div className="middle">
            <p className="label">Pass the phone to</p>
            <p className="big">{name}</p>
            <p className="note">Make sure nobody else can see the screen.</p>
          </div>
          <Action key={`open-${round.turn}`} label="Show my word" onClick={() => setRound(open(round))} />
        </>
      )}

      {/* Both versions look alike, so a glance from across the table gives nothing away. */}
      {round.phase === 'show' && (
        <>
          <div className="middle card">
            <p className="label">{round.turn === round.imposter ? 'You are the' : 'The word is'}</p>
            <p className="big">{round.turn === round.imposter ? 'Imposter' : round.word}</p>
          </div>
          <Action key={`close-${round.turn}`} label="Hide my word" onClick={() => setRound(close(round))} />
        </>
      )}

      {round.phase === 'play' && (
        <>
          <div className="middle">
            <p className="label">First clue</p>
            <p className="big">Player {round.starter + 1}</p>
            <p className="note">Talk it over, vote, then reveal the imposter.</p>
          </div>
          <Action key="reveal" label="Reveal imposter" onClick={() => setRound(reveal(round))} />
        </>
      )}

      {round.phase === 'result' && (
        <>
          <div className="middle">
            <p className="label">The imposter was</p>
            <p className="big">Player {round.imposter + 1}</p>
            <p className="label second">The word was</p>
            <p className="big">{round.word}</p>
          </div>
          <Action key="again" label="Play again" onClick={start} />
          <button className="secondary" onClick={() => setRound(null)}>
            Change players
          </button>
        </>
      )}
    </main>
  )
}
