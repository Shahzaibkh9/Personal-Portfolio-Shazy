import { Suspense, lazy, useEffect, useState } from 'react'
import App from './App'
import GamesPage from './games/GamesPage'

const GAMES = {
  'nebula-breach': { title: 'Nebula Breach', Game: lazy(() => import('./games/nebula/NebulaBreach')) },
  'bug-bounty': { title: 'Bug Bounty', Game: lazy(() => import('./games/bugs/BugBounty')) },
}

// "#/games" addresses are pages; anything else ("#about") is a section of the portfolio
const readPage = () => {
  const h = window.location.hash
  if (!h.startsWith('#/games')) return 'home'
  const id = h.split('/')[2]
  return Object.hasOwn(GAMES, id) ? id : 'games'
}

export default function Root() {
  const [page, setPage] = useState(readPage)
  const [visitedGames, setVisitedGames] = useState(page !== 'home')

  useEffect(() => {
    const on = () => {
      const p = readPage()
      setPage(p)
      if (p !== 'home') setVisitedGames(true)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    document.title = page === 'home' ? 'Muhammad Shahzaib Khateeb' : `${GAMES[page]?.title || 'Games'} | Shahzaib Khateeb`
  }, [page])

  if (GAMES[page]) {
    const { Game } = GAMES[page]
    return (
      <Suspense fallback={<div className="nb nb-failed">Loading game…</div>}>
        <Game />
      </Suspense>
    )
  }
  if (page === 'games') return <GamesPage />
  // coming back from the games: go straight to the portfolio, not through the landing gate again
  return <App skipGate={visitedGames} />
}
