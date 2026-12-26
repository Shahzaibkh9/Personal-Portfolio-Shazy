import { useCallback, useEffect, useRef, useState } from 'react'
import { isTouch } from '../../env'
import { Icon } from '../../components/ui'
import { bestScore, saveBest } from '../best'
import { sound } from '../synth'
import { SOUNDS } from './audio'
import { DEFAULTS, LIMITS, loadAim, saveAim } from './settings'
import { EMP_AT, MAX_CORE, Swarm } from './swarm'
import { View } from './view'

const GAME = 'bug-bounty'
const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }

const MESSAGES = {
  wave: (n) => ({ 1: 'Wave 1: protect the core', 2: 'Wave 2: moths. Let blue couriers pass!', 3: 'Wave 3: wasps inbound', 4: 'Wave 4: borers take three hits' })[n] || `Wave ${n}`,
  clear: ({ wave, bonus, repaired }) => `Wave ${wave} clear! Accuracy bonus +${bonus}${repaired ? ', core repaired' : ''}`,
  bite: () => 'The core was bitten!',
  friendly: () => 'That was a courier! -500',
  charged: () => 'Pulse ready',
}

const snapshot = (s) => ({ score: s.score, wave: s.wave, core: Math.max(0, s.core), mult: s.mult, ammo: s.ammo, reloading: s.reloadT > 0, charge: s.charge })

export default function BugBounty() {
  const canvas = useRef(null)
  const stage = useRef(null)
  const swarm = useRef(null)
  const view = useRef(null)
  const keys = useRef(new Set())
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
  const [aimSet, setAimSet] = useState(loadAim)
  const aimRef = useRef(aimSet)

  const setPaused = useCallback((p) => {
    pausedRef.current = p
    setPausedState(p)
    keys.current.clear()
  }, [])

  const toggleMute = useCallback(() => {
    sound.muted = !sound.muted
    setMuted(sound.muted)
  }, [])

  const changeAim = (patch) => {
    const next = { ...aimRef.current, ...patch }
    aimRef.current = next
    view.current.aim.size = next.size
    setAimSet(next)
    saveAim(next)
  }

  // At speed 1 the crosshair simply sits where the computer puts the pointer. Any other
  // speed needs the browser to hand over raw movement, which is what pointer lock does.
  const grabMouse = useCallback(() => {
    const c = canvas.current
    if (isTouch || aimRef.current.speed === 1 || !c?.requestPointerLock || document.pointerLockElement === c) return
    try {
      // if the browser says no, aiming falls back to the normal pointer
      c.requestPointerLock()?.catch?.(() => {})
    } catch (e) {}
  }, [])

  const start = useCallback(() => {
    setRecord(false)
    setPaused(false)
    setPhase('play')
    swarm.current.start()
    grabMouse()
  }, [setPaused, grabMouse])

  const resume = useCallback(() => {
    setPaused(false)
    grabMouse()
  }, [setPaused, grabMouse])

  useEffect(() => {
    // Esc releases the mouse without sending a key press, so treat a release as "pause"
    const change = () => !document.pointerLockElement && phaseRef.current === 'play' && !pausedRef.current && setPaused(true)
    document.addEventListener('pointerlockchange', change)
    return () => document.removeEventListener('pointerlockchange', change)
  }, [setPaused])

  useEffect(() => {
    if ((phase !== 'play' || paused) && document.pointerLockElement) document.exitPointerLock()
  }, [phase, paused])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let prev = ''
    let msgTimer
    const s = (swarm.current = new Swarm((type, data) => {
      sound.play(SOUNDS, type, data)
      view.current?.onEvent(type, data)
      if (MESSAGES[type]) {
        setMsg(MESSAGES[type](data))
        clearTimeout(msgTimer)
        msgTimer = setTimeout(() => setMsg(''), 2600)
      }
      if (type === 'over') {
        setRecord(saveBest(GAME, data))
        setBest(bestScore(GAME))
        setPhase('over')
      }
    }))
    const v = (view.current = new View(canvas.current, s))
    v.aim.show = !isTouch
    v.aim.size = aimRef.current.size

    const fit = () => {
      if (!stage.current) return // the screen is closing
      const { clientWidth: w, clientHeight: h } = stage.current
      if (w && h) v.resize(w, h)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(stage.current)
    fit()

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const playing = phaseRef.current === 'play' && !pausedRef.current
      if (playing) {
        for (const code of keys.current) {
          v.aim.x = Math.max(0, Math.min(s.w, v.aim.x + MOVE[code][0] * 75 * aimRef.current.speed * dt))
          v.aim.y = Math.max(0, Math.min(100, v.aim.y + MOVE[code][1] * 75 * aimRef.current.speed * dt))
        }
        s.update(dt)
      }
      v.render(pausedRef.current ? 0 : dt, playing)
      const snap = snapshot(s)
      const key = JSON.stringify(snap)
      if (key !== prev) {
        prev = key
        setHud(snap)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(msgTimer)
      ro.disconnect()
      swarm.current = view.current = null
    }
  }, [])

  useEffect(() => {
    const down = (e) => {
      const s = swarm.current
      if (!s || phaseRef.current !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault()
        if (!e.repeat) pausedRef.current ? resume() : setPaused(true)
        return
      }
      if (e.code === 'KeyM' && !e.repeat) return toggleMute()
      if (pausedRef.current) return
      if (MOVE[e.code]) {
        view.current.aim.show = true
        keys.current.add(e.code)
      } else if (e.code === 'Space') {
        const { x, y } = view.current.aim
        if (!e.repeat) s.shoot(x, y)
      } else if (e.code === 'KeyR') s.reload()
      else if (e.code === 'KeyE') s.pulse()
      else return
      e.preventDefault()
    }
    const up = (e) => keys.current.delete(e.code)
    const away = () => phaseRef.current === 'play' && setPaused(true)
    const hidden = () => document.hidden && away()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', away)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', away)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [setPaused, resume, toggleMute])

  const pointAt = (e) => {
    const v = view.current
    if (document.pointerLockElement === canvas.current) {
      const k = aimRef.current.speed / v.px
      v.aim.x = Math.max(0, Math.min(swarm.current.w, v.aim.x + e.movementX * k))
      v.aim.y = Math.max(0, Math.min(100, v.aim.y + e.movementY * k))
    } else {
      const r = stage.current.getBoundingClientRect()
      v.aim.x = (e.clientX - r.left) / v.px
      v.aim.y = (e.clientY - r.top) / v.px
    }
    v.aim.show = e.pointerType !== 'touch'
  }
  const fire = (e) => {
    if (phase !== 'play' || paused) return
    if (document.pointerLockElement !== canvas.current) pointAt(e)
    if (e.pointerType === 'mouse') grabMouse()
    if (e.button === 2) return swarm.current.reload()
    const { x, y } = view.current.aim
    swarm.current.shoot(x, y, e.pointerType === 'touch' ? 2.6 : 1.2)
  }

  const h = hud || { score: 0, wave: 0, core: MAX_CORE, mult: 1, ammo: 0, reloading: false, charge: 0 }
  const live = phase === 'play' && !paused
  return (
    <div className={`nb bb ${live ? 'live' : ''}`} ref={stage}>
      <canvas ref={canvas} className="nb-canvas" aria-label="Bug Bounty play field" onPointerMove={pointAt} onPointerDown={fire} onContextMenu={(e) => e.preventDefault()} />

      <div className="nb-top">
        <a href="#/games" className="nb-icon" aria-label="Back to games" title="Back to games">
          <Icon name="x" size={18} />
        </a>
        <div className="nb-top-right">
          <button className="nb-icon nb-text" onClick={(e) => (toggleMute(), e.currentTarget.blur())} aria-pressed={muted}>
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          {phase === 'play' && (
            <button className="nb-icon nb-text" onClick={(e) => (paused ? resume() : setPaused(true), e.currentTarget.blur())}>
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
              Wave {h.wave}
              <span className="nb-best">Best {Math.max(best, h.score).toLocaleString('en-US')}</span>
            </span>
          </div>
          <div className="nb-status">
            <span>
              Core{' '}
              <b>
                {h.core}/{MAX_CORE}
              </b>
            </span>
            <span>
              Combo <b>{h.mult}x</b>
            </span>
            <span>
              Shots <b>{h.reloading ? 'reloading' : h.ammo}</b>
            </span>
          </div>
        </>
      )}

      <div className="nb-msg" role="status">
        {phase === 'play' && msg}
      </div>

      {live && (
        <button className={`bb-pulse ${h.charge >= EMP_AT ? 'ready' : ''}`} disabled={h.charge < EMP_AT} onClick={(e) => (swarm.current.pulse(), e.currentTarget.blur())}>
          <i style={{ transform: `scaleX(${h.charge / EMP_AT})` }} />
          <span>{h.charge >= EMP_AT ? `Fire pulse${isTouch ? '' : ' (E)'}` : `Pulse ${h.charge}/${EMP_AT} hits`}</span>
        </button>
      )}

      {!live && (
        <div className="nb-overlay">
          <div className="nb-panel">
            {phase === 'menu' && (
              <>
                <h1>Bug Bounty</h1>
                <p>Bugs are swarming the server city. Zap them before they dive into the core, and let the blue couriers through.</p>
              </>
            )}
            {phase === 'over' && (
              <>
                <h1>{record ? 'New best score' : 'Core offline'}</h1>
                <p className="nb-final">{h.score.toLocaleString('en-US')}</p>
                <p>You reached wave {h.wave}.</p>
              </>
            )}
            {phase === 'play' && <h1>Paused</h1>}
            {phase !== 'over' && (
              <dl className="nb-keys">
                {isTouch ? (
                  <>
                    <dt>Tap a bug</dt>
                    <dd>Zap it</dd>
                    <dt>Pulse button</dt>
                    <dd>Clears the sky once charged</dd>
                  </>
                ) : (
                  <>
                    <dt>Mouse</dt>
                    <dd>Aim, click to zap</dd>
                    <dt>R / right click</dt>
                    <dd>Reload early</dd>
                    <dt>E</dt>
                    <dd>Pulse, after {EMP_AT} hits</dd>
                    <dt>Arrows + Space</dt>
                    <dd>Play without a mouse</dd>
                    <dt>P / M</dt>
                    <dd>Pause / sound</dd>
                  </>
                )}
              </dl>
            )}
            {!isTouch && phase !== 'over' && (
              <div className="bb-aim">
                <label>
                  <span>
                    Mouse speed <b>{aimSet.speed === 1 ? 'same as computer' : `${aimSet.speed.toFixed(1)}x`}</b>
                  </span>
                  <input type="range" min={LIMITS.speed[0]} max={LIMITS.speed[1]} step="0.1" value={aimSet.speed} onChange={(e) => changeAim({ speed: Number(e.target.value) })} />
                </label>
                <label>
                  <span>
                    Crosshair size <b>{Math.round(aimSet.size * 100)}%</b>
                  </span>
                  <input type="range" min={LIMITS.size[0]} max={LIMITS.size[1]} step="0.1" value={aimSet.size} onChange={(e) => changeAim({ size: Number(e.target.value) })} />
                </label>
                {(aimSet.speed !== DEFAULTS.speed || aimSet.size !== DEFAULTS.size) && (
                  <button type="button" onClick={() => changeAim(DEFAULTS)}>
                    Reset to default
                  </button>
                )}
              </div>
            )}
            <div className="nb-actions">
              <button className="nb-btn" onClick={phase === 'play' ? resume : start} autoFocus>
                {{ menu: 'Start game', play: 'Resume', over: 'Play again' }[phase]}
              </button>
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
