import { useCallback, useEffect, useRef, useState } from 'react'
import { isTouch, webglOK } from '../../env'
import { Icon } from '../../components/ui'
import { bestScore, saveBest } from '../best'
import { sound } from '../synth'
import { SOUNDS } from './audio'
import { Scene } from './scene'
import { LETTERS, Table } from './table'

const GAME = 'nebula-breach'

const KEYS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  KeyZ: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Slash: 'right',
  Space: 'launch',
  ArrowDown: 'launch',
  KeyQ: 'nudgeL',
  KeyE: 'nudgeR',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
}

const MESSAGES = {
  ball: (n) => `Ball ${n}: hold to charge, release to launch`,
  letter: (i) => `Key fragment ${LETTERS[i]}`,
  decrypted: (m) => `Name decrypted! ${m}x multiplier`,
  shield: () => 'Firewall node online',
  firewall: () => 'Firewall up! Ball saver on',
  overclock: (l) => `Reactors overclocked to level ${l}`,
  vault: (n) => (n ? `Vault hit! ${n} more to breach` : 'Vault bonus'),
  breach: () => 'VAULT BREACHED! Multiball',
  saved: () => 'Ball saved',
  extra: () => 'Extra ball!',
  drain: () => 'Signal lost',
  tilt: () => 'TILT! Flippers locked',
}

const snapshot = (t) => ({
  score: t.score,
  ball: t.ballNo,
  left: t.ballsLeft,
  mult: t.mult,
  level: t.level,
  vault: t.vaultHits,
  letters: t.letters.map((l) => (l ? 1 : 0)).join(''),
  saver: Math.ceil(t.saver),
  waiting: !!t.waiting && !t.queue,
  charge: Math.round(t.charge * 50) / 50,
})

export default function NebulaBreach() {
  const canvas = useRef(null)
  const stage = useRef(null)
  const table = useRef(null)
  const pausedRef = useRef(false)
  const [phase, setPhase] = useState('menu') // menu | play | over
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const [paused, setPausedState] = useState(false)
  const [muted, setMuted] = useState(sound.muted)
  const [hud, setHud] = useState(null)
  const [msg, setMsg] = useState('')
  const [best, setBest] = useState(() => bestScore(GAME))
  const [record, setRecord] = useState(false)
  const [failed, setFailed] = useState(!webglOK)

  const setPaused = useCallback((p) => {
    pausedRef.current = p
    setPausedState(p)
    const t = table.current
    if (p && t) {
      t.input.left = t.input.right = false
      t.charging = false
      t.charge = 0
    }
  }, [])

  const toggleMute = useCallback(() => {
    sound.muted = !sound.muted
    setMuted(sound.muted)
  }, [])

  const start = useCallback(() => {
    setRecord(false)
    setPaused(false)
    setPhase('play')
    table.current?.start()
  }, [setPaused])

  // engine: one table, one scene, one loop
  useEffect(() => {
    if (!webglOK) return
    let scene
    let raf = 0
    let last = performance.now()
    let prev = ''
    let msgTimer
    const t = (table.current = new Table((type, data) => {
      sound.play(SOUNDS, type, data)
      scene?.onEvent(type, data)
      if (MESSAGES[type]) {
        setMsg(MESSAGES[type](data))
        clearTimeout(msgTimer)
        msgTimer = setTimeout(() => setMsg(''), type === 'ball' ? 5000 : 2200)
      }
      if (type === 'launch') setMsg('')
      if (type === 'over') {
        setRecord(saveBest(GAME, data))
        setBest(bestScore(GAME))
        setPhase('over')
      }
    }))
    try {
      scene = new Scene(canvas.current, t)
    } catch (e) {
      console.error('Nebula Breach could not start WebGL', e)
      setFailed(true)
      return
    }

    const fit = () => {
      if (!stage.current) return // the screen is closing
      const { clientWidth: w, clientHeight: h } = stage.current
      if (!w || !h) return
      const wide = w >= 900
      scene.resize(w, h, wide ? { top: 24, bottom: 24, left: 290, right: 290 } : { top: 118, bottom: isTouch || w < 700 ? 96 : 30, left: 8, right: 8 })
    }
    const ro = new ResizeObserver(fit)
    ro.observe(stage.current)
    fit()

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!pausedRef.current) t.update(dt)
      scene.render(dt)
      const s = snapshot(t)
      const key = JSON.stringify(s)
      if (key !== prev) {
        prev = key
        setHud(s)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(msgTimer)
      ro.disconnect()
      scene.dispose()
      table.current = null
    }
  }, [])

  // keyboard
  useEffect(() => {
    const act = (e, down) => {
      const k = KEYS[e.code]
      const t = table.current
      if (!k || !t || e.ctrlKey || e.metaKey || e.altKey) return
      if (phaseRef.current !== 'play') return
      if (pausedRef.current && k !== 'pause' && k !== 'mute') return
      e.preventDefault()
      if (k === 'left' || k === 'right') t.press(k, down)
      else if (k === 'launch') t.pull(down)
      else if (down && !e.repeat) {
        if (k === 'nudgeL') t.nudge(-1)
        else if (k === 'nudgeR') t.nudge(1)
        else if (k === 'pause') setPaused(!pausedRef.current)
        else if (k === 'mute') toggleMute()
      }
    }
    const dn = (e) => act(e, true)
    const up = (e) => act(e, false)
    const away = () => phaseRef.current === 'play' && setPaused(true)
    const hidden = () => document.hidden && away()
    window.addEventListener('keydown', dn)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', away)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('keydown', dn)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', away)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [setPaused, toggleMute])

  // touch / mouse: left half and right half of the screen work the flippers
  const fingers = useRef(new Map())
  const pointer = (e, down) => {
    const t = table.current
    if (!t || phase !== 'play' || paused) return
    if (down) {
      const r = stage.current.getBoundingClientRect()
      fingers.current.set(e.pointerId, e.clientX - r.left < r.width / 2 ? 'left' : 'right')
      e.currentTarget.setPointerCapture?.(e.pointerId)
    } else fingers.current.delete(e.pointerId)
    const held = [...fingers.current.values()]
    t.press('left', held.includes('left'))
    t.press('right', held.includes('right'))
  }

  if (failed) {
    return (
      <div className="nb nb-failed">
        <h2>Nebula Breach needs WebGL</h2>
        <p>Your browser could not start 3D graphics. Try another browser, or turn on hardware acceleration.</p>
        <a className="nb-btn" href="#/games">
          Back to games
        </a>
      </div>
    )
  }

  const h = hud || { score: 0, ball: 0, left: 3, mult: 1, level: 1, vault: 0, letters: '00000', saver: 0, waiting: false, charge: 0 }
  return (
    <div className="nb" ref={stage}>
      <canvas
        ref={canvas}
        className="nb-canvas"
        aria-label="Nebula Breach pinball table"
        onPointerDown={(e) => pointer(e, true)}
        onPointerUp={(e) => pointer(e, false)}
        onPointerCancel={(e) => pointer(e, false)}
        onContextMenu={(e) => e.preventDefault()}
      />

      <div className="nb-top">
        <a href="#/games" className="nb-icon" aria-label="Back to games" title="Back to games">
          <Icon name="x" size={18} />
        </a>
        <div className="nb-top-right">
          <button className="nb-icon nb-text" onClick={(e) => (toggleMute(), e.currentTarget.blur())} aria-pressed={muted}>
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          {phase === 'play' && (
            <button className="nb-icon nb-text" onClick={(e) => (setPaused(!paused), e.currentTarget.blur())}>
              {paused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>
      </div>

      {phase !== 'menu' && (
        <>
          <div className="nb-score">
            <span className="nb-label">Score</span>
            <strong>{h.score.toLocaleString('en-US')}</strong>
            <span className="nb-sub">
              Ball {h.ball} · {h.left} left
              <span className="nb-best">Best {Math.max(best, h.score).toLocaleString('en-US')}</span>
            </span>
          </div>
          <div className="nb-status">
            <div className="nb-letters" aria-label="Letters collected">
              {LETTERS.map((l, i) => (
                <b key={l} className={h.letters[i] === '1' ? 'on' : ''}>
                  {l}
                </b>
              ))}
            </div>
            <span>
              Multiplier <b>{h.mult}x</b>
            </span>
            <span>
              Reactors <b>Lv {h.level}</b>
            </span>
            <span>
              Vault <b>{h.vault}/3</b>
            </span>
            {h.saver > 0 && (
              <span className="nb-saver">
                Ball saver <b>{h.saver}s</b>
              </span>
            )}
          </div>
        </>
      )}

      <div className="nb-msg" role="status">
        {phase === 'play' && msg}
      </div>

      {phase === 'play' && h.waiting && !paused && (
        <button
          className="nb-launch"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId)
            table.current?.pull(true)
          }}
          onPointerUp={() => table.current?.pull(false)}
          onPointerCancel={() => table.current?.pull(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <i style={{ transform: `scaleX(${h.charge})` }} />
          <span>Hold to launch</span>
        </button>
      )}

      {(phase !== 'play' || paused) && (
        <div className="nb-overlay">
          <div className="nb-panel">
            {phase === 'menu' && (
              <>
                <h1>Nebula Breach</h1>
                <p>Light the letters, power up the reactors and hit the vault three times to break it open for multiball.</p>
              </>
            )}
            {phase === 'over' && (
              <>
                <h1>{record ? 'New best score' : 'Game over'}</h1>
                <p className="nb-final">{h.score.toLocaleString('en-US')}</p>
              </>
            )}
            {phase === 'play' && <h1>Paused</h1>}
            {phase !== 'over' && (
              <dl className="nb-keys">
                {isTouch ? (
                  <>
                    <dt>Tap left / right</dt>
                    <dd>Flippers</dd>
                    <dt>Hold the launch button</dt>
                    <dd>Charge, then release</dd>
                  </>
                ) : (
                  <>
                    <dt>← → or A D</dt>
                    <dd>Flippers</dd>
                    <dt>Hold Space</dt>
                    <dd>Charge, then release</dd>
                    <dt>Q E</dt>
                    <dd>Nudge (too much tilts)</dd>
                    <dt>P / M</dt>
                    <dd>Pause / sound</dd>
                  </>
                )}
              </dl>
            )}
            <div className="nb-actions">
              {phase === 'play' ? (
                <button className="nb-btn" onClick={() => setPaused(false)} autoFocus>
                  Resume
                </button>
              ) : (
                <button className="nb-btn" onClick={start} autoFocus>
                  {phase === 'over' ? 'Play again' : 'Start game'}
                </button>
              )}
              {phase === 'play' ? (
                <button className="nb-btn ghost" onClick={start}>
                  Restart
                </button>
              ) : (
                <a className="nb-btn ghost" href="#/games">
                  All games
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
