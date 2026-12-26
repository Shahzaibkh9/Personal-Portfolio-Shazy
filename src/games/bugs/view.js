import { lowPower, reducedMotion } from '../../env'
import { EMP_AT, KINDS, MAG, MAX_CORE } from './swarm'

/*
 * Canvas view: a city of server towers at dusk, hand-drawn bugs, sparks and the
 * crosshair (which doubles as the ammo gauge). World units come from swarm.js.
 */

const TAU = Math.PI * 2
const MUZZLE = 15.5 // distance from the core's centre to the cannon's tip
const COLORS = { mite: '#ff7a59', moth: '#c9a6ff', wasp: '#ffd84d', borer: '#ff4f81', courier: '#5be7ff' }

const ellipse = (g, x, y, rx, ry, rot = 0) => {
  g.beginPath()
  g.ellipse(x, y, rx, ry, rot, 0, TAU)
}

/* Each bug is drawn facing right, about one unit in radius. */
const legs = (g, t, color) => {
  g.strokeStyle = color
  g.lineWidth = 0.09
  for (let i = -1; i <= 1; i++) {
    const sway = Math.sin(t * 14 + i) * 0.1
    g.beginPath()
    g.moveTo(i * 0.4, 0.4)
    g.lineTo(i * 0.5 + sway, 0.85)
    g.lineTo(i * 0.6 - 0.15 + sway, 1.05)
    g.stroke()
  }
}
const eye = (g, x, y, r) => {
  g.fillStyle = '#fff'
  ellipse(g, x, y, r, r)
  g.fill()
  g.fillStyle = '#1b0f2e'
  ellipse(g, x + r * 0.3, y, r * 0.5, r * 0.6)
  g.fill()
}
const wing = (g, t, x, len, color, speed = 38) => {
  g.fillStyle = color
  for (const s of [0, 0.5]) {
    g.save()
    g.translate(x - s * 0.3, -0.3)
    g.rotate(-0.5 - s * 0.5 + Math.sin(t * speed) * 0.55)
    ellipse(g, -len * 0.45, -len * 0.35, len * 0.65, len * 0.26, 0.6)
    g.fill()
    g.restore()
  }
}

const DRAW = {
  // round beetle whose shell is a circuit chip
  mite(g, t) {
    wing(g, t, 0, 1, 'rgba(255,225,210,.5)')
    legs(g, t, '#5c2030')
    g.fillStyle = COLORS.mite
    ellipse(g, -0.1, 0, 0.85, 0.65)
    g.fill()
    g.strokeStyle = '#8f2f2a'
    g.lineWidth = 0.08
    g.strokeRect(-0.45, -0.25, 0.5, 0.45)
    for (let i = 0; i < 3; i++) {
      g.beginPath()
      g.moveTo(-0.38 + i * 0.18, -0.25)
      g.lineTo(-0.38 + i * 0.18, -0.48)
      g.moveTo(-0.38 + i * 0.18, 0.2)
      g.lineTo(-0.38 + i * 0.18, 0.44)
      g.stroke()
    }
    g.fillStyle = '#5c2030'
    ellipse(g, 0.72, 0.02, 0.34, 0.36)
    g.fill()
    eye(g, 0.82, -0.08, 0.18)
  },
  // floppy moth with pixel-spotted wings
  moth(g, t) {
    const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 9))
    for (const s of [-1, 1]) {
      g.save()
      g.scale(1, s * flap)
      g.fillStyle = COLORS.moth
      g.beginPath()
      g.moveTo(0.3, 0)
      g.quadraticCurveTo(0.55, -1.35, -0.35, -1.25)
      g.quadraticCurveTo(-1.05, -0.9, -0.5, 0)
      g.fill()
      g.fillStyle = '#6a3fb5'
      g.fillRect(-0.3, -0.95, 0.24, 0.24)
      g.fillRect(-0.02, -0.7, 0.16, 0.16)
      g.restore()
    }
    g.fillStyle = '#4b2a80'
    ellipse(g, 0, 0, 0.75, 0.22)
    g.fill()
    g.strokeStyle = '#e8dcff'
    g.lineWidth = 0.06
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(0.65, 0)
      g.quadraticCurveTo(0.95, s * 0.1, 1.1, s * 0.45)
      g.stroke()
    }
    eye(g, 0.62, -0.08, 0.15)
  },
  // slim dart with a warning-tape tail
  wasp(g, t) {
    wing(g, t, 0.1, 1.15, 'rgba(210,255,250,.55)', 60)
    g.fillStyle = COLORS.wasp
    g.beginPath()
    g.moveTo(0.35, -0.3)
    g.quadraticCurveTo(-0.6, -0.6, -1.35, 0.15)
    g.quadraticCurveTo(-0.5, 0.55, 0.35, 0.3)
    g.fill()
    g.save()
    g.clip()
    g.strokeStyle = '#33204d'
    g.lineWidth = 0.17
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.moveTo(-1.15 + i * 0.36, -0.7)
      g.lineTo(-1.35 + i * 0.36, 0.7)
      g.stroke()
    }
    g.restore()
    g.fillStyle = '#33204d'
    ellipse(g, 0.62, 0, 0.4, 0.33)
    g.fill()
    eye(g, 0.74, -0.06, 0.17)
  },
  // armoured digger: three plates that crack as it is hit
  borer(g, t, b) {
    wing(g, t, -0.1, 0.9, 'rgba(255,200,220,.45)', 46)
    legs(g, t, '#4a1033')
    ;[-0.65, -0.15, 0.32].forEach((x, i) => {
      g.fillStyle = b.hp > i ? COLORS.borer : '#6d3150'
      ellipse(g, x, 0, 0.42, 0.72 - i * 0.05)
      g.fill()
      g.strokeStyle = '#4a1033'
      g.lineWidth = 0.08
      g.stroke()
    })
    g.fillStyle = '#e9d5e0'
    g.save()
    g.translate(0.75, 0)
    g.beginPath()
    g.moveTo(0, -0.34)
    g.lineTo(0.62, Math.sin(t * 30) * 0.06)
    g.lineTo(0, 0.34)
    g.fill()
    g.restore()
    eye(g, 0.55, -0.24, 0.17)
  },
  // friendly delivery drone carrying a sealed packet
  courier(g, t) {
    g.strokeStyle = '#d8faff'
    g.lineWidth = 0.1
    g.beginPath()
    g.moveTo(-0.75, -0.55)
    g.lineTo(0.75, -0.55)
    g.stroke()
    for (const x of [-0.75, 0.75]) {
      g.fillStyle = 'rgba(91,231,255,.5)'
      ellipse(g, x, -0.68, 0.45 * Math.abs(Math.cos(t * 25)) + 0.08, 0.07)
      g.fill()
    }
    g.fillStyle = COLORS.courier
    g.beginPath()
    g.roundRect(-0.5, -0.6, 1, 0.45, 0.2)
    g.fill()
    g.fillStyle = '#f4fdff'
    g.fillRect(-0.55, 0, 1.1, 0.72)
    g.strokeStyle = '#1686a3'
    g.lineWidth = 0.08
    g.strokeRect(-0.55, 0, 1.1, 0.72)
    // tick mark: safe to let through
    g.strokeStyle = '#12a071'
    g.lineWidth = 0.13
    g.beginPath()
    g.moveTo(-0.22, 0.36)
    g.lineTo(-0.04, 0.52)
    g.lineTo(0.26, 0.17)
    g.stroke()
  },
}

export class View {
  constructor(canvas, swarm) {
    this.canvas = canvas
    this.g = canvas.getContext('2d', { alpha: false, desynchronized: true }) // desynchronized: less lag behind the mouse
    this.swarm = swarm
    this.back = document.createElement('canvas')
    this.aim = { x: 80, y: 45, show: true, size: 1 }
    this.gun = -Math.PI / 2
    this.bits = []
    this.texts = []
    this.beams = []
    this.shake = 0
    this.flash = 0
    this.ring = 0
    this.kick = 0
    this.time = 0
  }

  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2)
    this.canvas.width = this.back.width = Math.round(w * dpr)
    this.canvas.height = this.back.height = Math.round(h * dpr)
    this.px = h / 100 // css pixels per world unit
    this.k = this.canvas.height / 100
    const old = this.swarm.w
    this.swarm.w = w / this.px
    for (const b of this.swarm.bugs) b.x *= this.swarm.w / old
    this.aim.x *= this.swarm.w / old
    this.paintCity()
  }

  paintCity() {
    const g = this.back.getContext('2d')
    const { w } = this.swarm
    g.setTransform(this.k, 0, 0, this.k, 0, 0)
    const sky = g.createLinearGradient(0, 0, 0, 100)
    sky.addColorStop(0, '#131a47')
    sky.addColorStop(0.45, '#4b2a6e')
    sky.addColorStop(0.75, '#a8456f')
    sky.addColorStop(1, '#f08a5d')
    g.fillStyle = sky
    g.fillRect(0, 0, w, 100)

    let s = 11
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.5})`
      g.fillRect(rnd() * w, rnd() * 45, 0.25, 0.25)
    }
    // data streams drifting across the sky
    g.lineWidth = 0.35
    for (let i = 0; i < 6; i++) {
      g.strokeStyle = `rgba(91,231,255,${0.06 + rnd() * 0.08})`
      const y = 12 + rnd() * 45
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y - 12, w * 0.6, y + 14, w, y - 4)
      g.stroke()
    }

    this.leds = []
    const row = (base, color, min, max, lit) => {
      let x = -rnd() * 6
      while (x < w) {
        const tw = 7 + rnd() * 8
        const h = min + rnd() * (max - min)
        const top = base - h
        g.fillStyle = color
        g.fillRect(x, top, tw, 100 - top)
        if (rnd() > 0.6) g.fillRect(x + tw * 0.45, top - 5, 0.5, 5)
        if (lit) {
          for (let y = top + 2; y < 97; y += 3) {
            g.fillStyle = 'rgba(255,255,255,.05)'
            g.fillRect(x + 0.8, y, tw - 1.6, 1.8)
            for (let i = 0; i < 3; i++) if (rnd() > 0.45) this.leds.push([x + 1.4 + i * 1.3, y + 0.6, rnd() > 0.3 ? '#2bffc6' : '#ffb84d', rnd() * 6])
          }
        }
        x += tw + 0.7
      }
    }
    row(96, '#6b3468', 14, 36, false)
    row(100, '#38204f', 10, 26, false)
    row(100, '#1b1235', 5, 14, true)

    // the tower that holds the core
    const c = this.swarm.corePos
    g.fillStyle = '#120b28'
    g.beginPath()
    g.moveTo(c.x - 9, 100)
    g.lineTo(c.x - 5, c.y + 6)
    g.lineTo(c.x + 5, c.y + 6)
    g.lineTo(c.x + 9, 100)
    g.fill()
    g.strokeStyle = '#5be7ff'
    g.lineWidth = 0.3
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.moveTo(c.x - 5.5 - i * 0.8, c.y + 8.5 + i * 3.2)
      g.lineTo(c.x + 5.5 + i * 0.8, c.y + 8.5 + i * 3.2)
      g.stroke()
    }
  }

  onEvent(type, d) {
    if (type === 'shot') {
      this.gun = this.gunGoal(d.x, d.y)
      const c = this.swarm.corePos
      const reach = Math.hypot(d.x - c.x, d.y - c.y)
      const x0 = c.x + Math.cos(this.gun) * MUZZLE
      const y0 = c.y + Math.sin(this.gun) * MUZZLE
      if (reach > MUZZLE) this.beams.push({ ...d, x0, y0, life: 1 })
      this.kick = 1
    } else if (type === 'squash') {
      this.burst(d.x, d.y, COLORS[d.kind], 16)
      this.say(d.x, d.y, `+${d.points}`, '#fff')
    } else if (type === 'dent') this.burst(d.x, d.y, COLORS[d.kind], 5)
    else if (type === 'friendly') {
      this.burst(d.x, d.y, COLORS.courier, 14)
      this.say(d.x, d.y, '-500', '#ff8095')
    } else if (type === 'bite') {
      this.burst(d.x, d.y, '#5be7ff', 22)
      this.shake = 1
      this.flash = 1
    } else if (type === 'pulse') this.ring = 1
  }

  /** Angle from the core to a point; holds still when the point is on the core itself. */
  gunGoal(x, y) {
    const c = this.swarm.corePos
    return Math.hypot(x - c.x, y - c.y) < 2 ? this.gun : Math.atan2(y - c.y, x - c.x)
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU
      const v = 8 + Math.random() * 30
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8, s: 0.5 + Math.random() * 0.9, color, life: 1 })
    }
    if (this.bits.length > 300) this.bits.splice(0, this.bits.length - 300)
  }

  say(x, y, text, color) {
    const m = 8
    this.texts.push({ x: Math.max(m, Math.min(this.swarm.w - m, x)), y, text, color, life: 1 })
  }

  render(dt, playing) {
    const { g, swarm } = this
    this.time += dt
    const fade = (list, rate) => list.filter((p) => (p.life -= dt * rate) > 0)
    this.bits = fade(this.bits, 1.5)
    this.texts = fade(this.texts, 1.1)
    this.beams = fade(this.beams, 8)
    for (const k of ['shake', 'flash', 'kick']) this[k] = Math.max(0, this[k] - dt * 4)
    this.ring = Math.max(0, this.ring - dt * 1.8)

    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(this.back, 0, 0)
    const j = reducedMotion ? 0 : this.shake * this.k
    g.setTransform(this.k, 0, 0, this.k, Math.sin(this.time * 80) * j, Math.cos(this.time * 67) * j)

    for (const [x, y, color, p] of this.leds) {
      if (Math.sin(this.time * 2 + p * 3) < -0.2) continue
      g.fillStyle = color
      g.fillRect(x, y, 0.6, 0.6)
    }
    this.drawGun(dt)
    this.drawCore()

    for (const b of swarm.bugs) {
      if (b.diving) {
        g.strokeStyle = `rgba(255,90,110,${0.5 + 0.4 * Math.sin(this.time * 14)})`
        g.lineWidth = 0.4
        ellipse(g, b.x, b.y, b.size * 1.5, b.size * 1.5)
        g.stroke()
      }
      g.save()
      g.translate(b.x, b.y)
      const s = b.size * (1 + b.hurt * 0.2)
      g.scale(b.vx < 0 ? -s : s, s)
      if (!KINDS[b.kind].friendly) g.rotate(Math.max(-0.6, Math.min(0.6, Math.atan2(b.vy, Math.abs(b.vx) + 6))))
      DRAW[b.kind](g, b.t, b)
      g.restore()
    }

    for (const b of this.beams) {
      g.strokeStyle = `rgba(160,255,235,${b.life})`
      g.lineWidth = 0.7 * b.life
      g.beginPath()
      g.moveTo(b.x0, b.y0)
      g.lineTo(b.x, b.y)
      g.stroke()
    }
    for (const p of this.bits) {
      p.vy += 50 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      g.globalAlpha = Math.min(1, p.life * 1.5)
      g.fillStyle = p.color
      g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s)
    }
    g.textAlign = 'center'
    g.font = '800 3.4px "JetBrains Mono", monospace'
    for (const t of this.texts) {
      g.globalAlpha = Math.min(1, t.life * 2)
      g.fillStyle = t.color
      g.fillText(t.text, t.x, t.y - (1 - t.life) * 8)
    }
    g.globalAlpha = 1

    if (this.ring > 0) {
      const c = swarm.corePos
      g.strokeStyle = `rgba(43,255,198,${this.ring})`
      g.lineWidth = 3 * this.ring
      const r = (1 - this.ring) * Math.max(swarm.w, 110)
      ellipse(g, c.x, c.y, r, r)
      g.stroke()
    }
    if (this.flash > 0) {
      g.fillStyle = `rgba(255,60,90,${this.flash * 0.25})`
      g.fillRect(-5, -5, swarm.w + 10, 110)
    }
    if (playing && this.aim.show) this.drawAim()
  }

  /** Plasma cannon riding a ring around the core, always pointing at the crosshair. */
  drawGun(dt) {
    const { g, swarm, aim } = this
    const c = swarm.corePos
    const diff = this.gunGoal(aim.x, aim.y) - this.gun
    const turn = Math.atan2(Math.sin(diff), Math.cos(diff)) // shortest way round
    this.gun += turn * (1 - Math.exp(-dt * 45))
    const back = this.kick * 2

    g.save()
    g.translate(c.x, c.y)
    g.rotate(this.gun)
    // carriage hugging the core's shield
    g.strokeStyle = '#2c1f52'
    g.lineWidth = 2.4
    g.lineCap = 'round'
    g.beginPath()
    g.arc(0, 0, 7.2, -0.85, 0.85)
    g.stroke()
    g.lineCap = 'butt'
    g.strokeStyle = '#5be7ff'
    g.lineWidth = 0.35
    g.beginPath()
    g.arc(0, 0, 7.2, -0.8, 0.8)
    g.stroke()
    // body, then two rails with a plasma channel between them
    g.translate(-back, 0)
    g.fillStyle = '#40307a'
    g.beginPath()
    g.moveTo(6.6, -3)
    g.lineTo(10, -2.3)
    g.lineTo(10, 2.3)
    g.lineTo(6.6, 3)
    g.fill()
    const heat = swarm.reloadT > 0 ? '#ffb84d' : '#2bffc6'
    g.fillStyle = heat
    g.globalAlpha = 0.55 + this.kick * 0.45
    g.fillRect(9, -0.55, MUZZLE - 9.6, 1.1)
    g.globalAlpha = 1
    g.fillStyle = '#d9d0ff'
    g.fillRect(9, -1.75, MUZZLE - 9, 1.05)
    g.fillRect(9, 0.7, MUZZLE - 9, 1.05)
    g.fillStyle = '#ff7a59'
    g.fillRect(12.6, -2.05, 0.9, 1.5)
    g.fillRect(12.6, 0.55, 0.9, 1.5)
    if (this.kick > 0.3) {
      g.fillStyle = `rgba(220,255,245,${this.kick})`
      ellipse(g, MUZZLE + 1.4, 0, 2.6 * this.kick, 1.5 * this.kick)
      g.fill()
    }
    g.restore()
  }

  drawCore() {
    const { g, swarm } = this
    const c = swarm.corePos
    const f = Math.max(0, swarm.core) / MAX_CORE
    const color = f > 0.6 ? '43,255,198' : f > 0.2 ? '255,200,80' : '255,90,110'
    const r = c.r * (0.62 + Math.sin(this.time * 3) * 0.04)
    const halo = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 2.4)
    halo.addColorStop(0, `rgba(${color},.55)`)
    halo.addColorStop(1, `rgba(${color},0)`)
    g.fillStyle = halo
    ellipse(g, c.x, c.y, c.r * 2.4, c.r * 2.4)
    g.fill()
    g.fillStyle = `rgb(${color})`
    g.beginPath()
    for (let i = 0; i < 6; i++) g.lineTo(c.x + Math.cos((i / 6) * TAU + this.time * 0.4) * r, c.y + Math.sin((i / 6) * TAU + this.time * 0.4) * r)
    g.fill()
    // one shield segment per point of health
    g.lineWidth = 0.7
    for (let i = 0; i < MAX_CORE; i++) {
      const a = -Math.PI / 2 + (i / MAX_CORE) * TAU
      g.strokeStyle = i < swarm.core ? `rgb(${color})` : 'rgba(255,255,255,.18)'
      g.beginPath()
      g.arc(c.x, c.y, c.r, a + 0.12, a + TAU / MAX_CORE - 0.12)
      g.stroke()
    }
  }

  drawAim() {
    const { g, swarm, aim } = this
    const r = 3.6 * aim.size + this.kick * 0.9
    g.lineWidth = 0.6 * Math.sqrt(aim.size)
    for (let i = 0; i < MAG; i++) {
      const a = -Math.PI / 2 + (i / MAG) * TAU
      const loaded = swarm.reloadT > 0 ? i / MAG < 1 - swarm.reloadT / 0.9 : i < swarm.ammo
      g.strokeStyle = !loaded ? 'rgba(255,255,255,.25)' : swarm.reloadT > 0 ? '#ffb84d' : '#fff'
      g.beginPath()
      g.arc(aim.x, aim.y, r, a + 0.09, a + TAU / MAG - 0.09)
      g.stroke()
    }
    g.fillStyle = swarm.charge >= EMP_AT ? '#2bffc6' : '#fff'
    ellipse(g, aim.x, aim.y, 0.55, 0.55)
    g.fill()
  }
}
