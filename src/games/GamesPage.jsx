import { useEffect } from 'react'
import { NAME } from '../data/content'
import { currentMode } from '../env'
import { Icon } from '../components/ui'
import { bestScore } from './best'
import { ARC, BUMPERS, FLIPPER, LEFT, LETTER_TARGETS, RIGHT, SHIELD_TARGETS, SLINGS, VAULT, WALLS } from './nebula/table'

/** Little blueprint of the real table, drawn from the same layout the physics uses. */
function TableArt() {
  const line = (s, i, c) => <line key={i} x1={s.ax} y1={s.ay} x2={s.bx} y2={s.by} className={c} />
  const tip = Math.cos(FLIPPER.rest) * FLIPPER.len
  return (
    <svg viewBox="-5.4 -20.9 11.7 22.3" className="game-art" aria-hidden="true">
      <g transform="scale(1 -1)">
        <path d={`M${LEFT} -1V${ARC.y}A${ARC.r} ${ARC.r} 0 0 0 ${RIGHT} ${ARC.y}V-1Z`} className="ga-shell" />
        {WALLS.map((s, i) => line(s, i, 'ga-wall'))}
        {LETTER_TARGETS.map((s, i) => line(s, i, 'ga-amber'))}
        {SHIELD_TARGETS.map((s, i) => line(s, i, 'ga-mint'))}
        {SLINGS.map((p, i) => (
          <polygon key={i} points={p.map((q) => q.join(',')).join(' ')} className="ga-sling" />
        ))}
        {BUMPERS.map((b, i) => (
          <g key={i} className={`ga-bumper n${i}`}>
            <circle cx={b.x} cy={b.y} r={b.r} />
            <circle cx={b.x} cy={b.y} r={b.r * 0.4} />
          </g>
        ))}
        <circle cx={VAULT.x} cy={VAULT.y} r={VAULT.r} className="ga-vault" />
        {[-1, 1].map((s) => (
          <line key={s} x1={s * FLIPPER.x} y1={FLIPPER.y} x2={s * (FLIPPER.x - tip)} y2={FLIPPER.y + Math.sin(FLIPPER.rest) * FLIPPER.len} className="ga-flip" />
        ))}
        <circle cx="0.7" cy="6.4" r="0.32" className="ga-ball" />
      </g>
    </svg>
  )
}

/** A mite caught in the crosshair above the server city. */
function BugArt() {
  const towers = [[0, 30], [9, 18], [19, 26], [28, 14], [38, 22], [48, 34]]
  return (
    <svg viewBox="0 0 58 104" className="game-art bug-art" aria-hidden="true">
      {towers.map(([x, h]) => (
        <g key={x}>
          <rect x={x} y={104 - h} width="8.4" height={h} fill="#1b1235" />
          <rect x={x + 1.5} y={107 - h} width="1.2" height="1.2" fill="#2bffc6" />
          <rect x={x + 4} y={111 - h} width="1.2" height="1.2" fill="#ffb84d" />
        </g>
      ))}
      <g transform="translate(29 42) rotate(-12)">
        <ellipse cx="-4" cy="-9" rx="8" ry="3.4" transform="rotate(38 -4 -9)" fill="#ffe1d2" opacity=".6" />
        <path d="M-5 5l-2 5M0 6v5M5 5l2 5" stroke="#5c2030" strokeWidth="1.2" />
        <ellipse rx="10" ry="7.6" fill="#ff7a59" />
        <rect x="-5.5" y="-3" width="6.5" height="6" fill="none" stroke="#8f2f2a" strokeWidth="1" />
        <circle cx="9" r="4.4" fill="#5c2030" />
        <circle cx="10.4" cy="-1.2" r="2.1" fill="#fff" />
        <circle cx="11" cy="-1.2" r="1.1" fill="#1b0f2e" />
      </g>
      <circle cx="29" cy="42" r="19" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="11.9 3" />
    </svg>
  )
}

const GAMES = [
  {
    id: 'nebula-breach',
    title: 'Nebula Breach',
    desc: 'A 3D space pinball table. Spell my name on the target bank, overclock the reactors, and break into the vault to set off multiball.',
    points: ['Three balls, plus an extra one at 150,000 points', 'Keyboard on desktop, touch on your phone', 'Your best score is kept on this device'],
    tech: ['Three.js', 'WebGL', 'Custom physics', 'Web Audio'],
    Art: TableArt,
  },
  {
    id: 'bug-bounty',
    title: 'Bug Bounty',
    desc: 'A target shooter about squashing software bugs. Zap the swarm before it dives into the server core, and never hit a friendly courier.',
    points: ['Four kinds of bug, each with its own flight style', 'Chain hits for a 5x combo and charge a screen-clearing pulse', 'Mouse, touch or keyboard'],
    tech: ['Canvas 2D', 'Hand-drawn in code', 'Web Audio'],
    Art: BugArt,
  },
]

export default function GamesPage() {
  const hacker = currentMode() === 'hacker'
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])
  return (
    <div className="games-page">
      <div className="bg-layer" aria-hidden="true">
        <div className="bg-grid" />
        <div className="blob b1" />
        <div className="blob b2" />
      </div>
      <header className="nav scrolled">
        <div className="nav-inner">
          <a href="#home" className="logo">
            {hacker ? (
              <>
                <span className="accent">~/</span>shahzaib/games<span className="blink">_</span>
              </>
            ) : (
              <>
                <span className="logo-mark">SK</span>
                <span>Shahzaib Khateeb</span>
              </>
            )}
          </a>
          <a href="#home" className="text-link games-back">
            Back to portfolio
          </a>
        </div>
      </header>
      <main className="container games-main">
        <h1 className="sec-title">{hacker ? 'ls ./games' : 'Games'}</h1>
        <p className="games-intro">Things I build for fun. They run right here in your browser, with nothing to install.</p>
        <div className="games-list">
          {GAMES.map(({ id, title, desc, points, tech, Art }) => {
            const best = bestScore(id)
            return (
              <article key={id} className="card game-card">
                <Art />
                <div className="game-info">
                  <h2>{title}</h2>
                  <p>{desc}</p>
                  <ul className={hacker ? 'list-arrow' : 'feat'}>
                    {points.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <div className="tags">
                    {tech.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="game-play">
                    <a href={`#/games/${id}`} className="btn btn-primary" aria-label={`Play ${title}`}>
                      Play now <Icon name="arrow" size={16} />
                    </a>
                    {best > 0 && <span className="muted">Your best: {best.toLocaleString('en-US')}</span>}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>
            © {new Date().getFullYear()} {NAME}
          </span>
        </div>
      </footer>
    </div>
  )
}
