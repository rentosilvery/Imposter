# Imposter

A pass-the-phone party game for 3 to 20 players. Everyone sees the same secret word except one
randomly chosen imposter. Live at https://rentosilvery.github.io/Imposter/

1. Choose the number of players, type their names if you like (they're remembered), and press **Start**.
2. Each player opens their word, hides it, and passes the phone on.
3. Take turns giving a clue, vote, then reveal the imposter.

Words don't repeat until all of them have been used. On a phone, use **Add to Home Screen** to
install it.

**Offline:** open the game once while online and wait for **Ready to play offline** on the start
screen. On iPhone, do this in the Home Screen app itself: iOS stores it separately from Safari.

## Development

React + TypeScript + Vite PWA, no backend. Same setup as Darts.

```bash
npm install
npm run dev
npm test
npm run build
```

- `src/words.ts`: the word list (one or two words each)
- `src/engine.ts`: game rules
- `src/App.tsx`: screens

Every push to `main` tests, builds and publishes to GitHub Pages.
