/*
 * Bug Bounty — rules and movement. No drawing in here.
 *
 * The world is always 100 units tall and `w` units wide, with y pointing down.
 * Bugs roam the sky for a while, then dive at the core. Couriers are friendly.
 */

export const KINDS = {
  mite: { hp: 1, size: 3.6, speed: 26, points: 100, roam: [3, 6] },
  moth: { hp: 1, size: 4, speed: 30, points: 200, roam: [4, 7] },
  wasp: { hp: 1, size: 3.2, speed: 50, points: 350, roam: [2.5, 5] },
  borer: { hp: 3, size: 5.6, speed: 17, points: 600, roam: [4, 7] },
  courier: { hp: 1, size: 4, speed: 24, points: 0, friendly: true },
}
export const MAG = 8
export const MAX_CORE = 5
export const EMP_AT = 15 // hits needed to charge the pulse
const RELOAD = 0.9

const rand = (a, b) => a + Math.random() * (b - a)

export class Swarm {
  constructor(emit = () => {}) {
    this.emit = emit
    this.w = 160
    this.reset()
  }

  reset() {
    this.state = 'idle'
    this.bugs = []
    this.queue = []
    this.score = 0
    this.wave = 0
    this.core = MAX_CORE
    this.ammo = MAG
    this.reloadT = 0
    this.combo = 0
    this.charge = 0
    this.shots = 0
    this.hits = 0
    this.spawnT = 0
    this.courierT = 0
    this.breakT = 0
  }

  get corePos() {
    return { x: this.w / 2, y: 79, r: 5 }
  }

  get mult() {
    return Math.min(5, 1 + Math.floor(this.combo / 5))
  }

  /** Narrow screens give less room, so everything flies a little slower there. */
  get pace() {
    return Math.max(0.55, Math.min(1, this.w / 140)) * (1 + Math.min(this.wave, 15) * 0.05)
  }

  start() {
    this.reset()
    this.state = 'play'
    this.nextWave()
  }

  nextWave() {
    const n = ++this.wave
    this.shots = this.hits = 0
    this.queue = Array.from({ length: 5 + n * 2 }, () => {
      const r = Math.random()
      if (n >= 4 && r < 0.12) return 'borer'
      if (n >= 3 && r < 0.35) return 'wasp'
      if (n >= 2 && r < 0.65) return 'moth'
      return 'mite'
    })
    this.spawnT = 1
    this.courierT = n >= 2 ? rand(3, 6) : Infinity
    this.emit('wave', n)
  }

  spawn(kind) {
    const k = KINDS[kind]
    const left = Math.random() < 0.5
    const b = { kind, hp: k.hp, size: k.size, x: left ? -6 : this.w + 6, y: rand(25, 60), vx: 0, vy: 0, t: rand(0, 6), hurt: 0 }
    if (k.friendly) {
      b.y = rand(24, 46)
      b.vx = (left ? 1 : -1) * k.speed * this.pace
    } else {
      b.roam = rand(...k.roam)
      this.aim(b)
    }
    this.bugs.push(b)
  }

  aim(b) {
    b.tx = rand(8, this.w - 8)
    b.ty = rand(20, 58)
  }

  update(dt) {
    if (this.state !== 'play') return
    if (this.reloadT > 0) {
      this.reloadT -= dt
      if (this.reloadT <= 0) {
        this.reloadT = 0
        this.ammo = MAG
        this.emit('loaded')
      }
    }

    if (this.breakT > 0) {
      this.breakT -= dt
      if (this.breakT <= 0) this.nextWave()
    } else {
      this.spawnT -= dt
      const active = this.bugs.filter((b) => b.kind !== 'courier').length
      if (this.queue.length && this.spawnT <= 0 && active < 3 + this.wave / 2) {
        this.spawn(this.queue.pop())
        this.spawnT = Math.max(0.4, 1.3 - this.wave * 0.08)
      }
      this.courierT -= dt
      if (this.courierT <= 0) {
        this.spawn('courier')
        this.courierT = rand(6, 11)
      }
    }

    for (const b of this.bugs) this.move(b, dt)
    this.bugs = this.bugs.filter((b) => !b.gone)
    if (this.core <= 0) {
      this.state = 'over'
      this.emit('over', this.score)
    } else if (this.breakT <= 0 && !this.queue.length && !this.bugs.some((b) => b.kind !== 'courier')) this.endWave()
  }

  endWave() {
    const accuracy = this.shots ? this.hits / this.shots : 0
    const bonus = Math.round((500 * this.wave * Math.min(1, accuracy)) / 50) * 50
    this.score += bonus
    const repaired = this.wave % 3 === 0 && this.core < MAX_CORE
    if (repaired) this.core++
    this.breakT = 2.6
    this.emit('clear', { wave: this.wave, bonus, repaired })
  }

  move(b, dt) {
    const k = KINDS[b.kind]
    b.t += dt
    b.hurt = Math.max(0, b.hurt - dt * 5)
    if (k.friendly) {
      b.x += b.vx * dt
      b.y += Math.sin(b.t * 2) * 3 * dt
      if (b.x < -8 || b.x > this.w + 8) {
        b.gone = true
        this.score += 150
        this.emit('delivered')
      }
      return
    }

    b.roam -= dt
    const core = this.corePos
    if (b.roam <= 0) {
      b.diving = true
      b.tx = core.x
      b.ty = core.y
    }
    const dx = b.tx - b.x
    const dy = b.ty - b.y
    const d = Math.hypot(dx, dy) || 1
    if (b.diving && d < core.r + b.size * 0.5) {
      b.gone = true
      this.core--
      this.combo = 0
      return this.emit('bite', b)
    }
    if (!b.diving && d < 5) this.aim(b)

    let speed = k.speed * this.pace
    if (b.kind === 'wasp') speed *= Math.sin(b.t * 3) > -0.3 ? 1.15 : 0.25 // dart, hover, dart
    const turn = Math.min(1, dt * (b.diving ? 5 : 2.6))
    b.vx += ((dx / d) * speed - b.vx) * turn
    b.vy += ((dy / d) * speed - b.vy) * turn
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (b.kind === 'moth') b.y += Math.cos(b.t * 7) * 22 * dt
  }

  reload() {
    if (this.state !== 'play' || this.reloadT > 0 || this.ammo === MAG) return
    this.reloadT = RELOAD
    this.emit('reload')
  }

  /** Fire at a point. `slack` widens the hit area for fingers. */
  shoot(x, y, slack = 1.2) {
    if (this.state !== 'play') return
    if (this.reloadT > 0) return this.emit('empty')
    this.ammo--
    if (this.breakT <= 0) this.shots++
    this.emit('shot', { x, y })
    let hit = null
    let best = Infinity
    for (const b of this.bugs) {
      const d = Math.hypot(b.x - x, b.y - y)
      if (d < b.size + slack && d < best) {
        best = d
        hit = b
      }
    }
    if (!hit) this.combo = 0
    else {
      if (this.breakT <= 0) this.hits++
      this.damage(hit, 1, true)
    }
    this.bugs = this.bugs.filter((b) => !b.gone)
    if (this.ammo <= 0) this.reload()
  }

  damage(b, n, aimed) {
    const k = KINDS[b.kind]
    if (k.friendly) {
      b.gone = true
      this.combo = 0
      this.score = Math.max(0, this.score - 500)
      return this.emit('friendly', b)
    }
    b.hp -= n
    b.hurt = 1
    if (aimed) {
      this.combo++
      if (this.charge < EMP_AT && ++this.charge === EMP_AT) this.emit('charged')
    }
    if (b.hp > 0) return this.emit('dent', b)
    b.gone = true
    const points = k.points * this.mult
    this.score += points
    this.emit('squash', { ...b, points })
  }

  /** Clears every bug on screen. Couriers are shielded. */
  pulse() {
    if (this.state !== 'play' || this.charge < EMP_AT) return
    this.charge = 0
    this.emit('pulse')
    for (const b of this.bugs) if (!KINDS[b.kind].friendly) this.damage(b, 9, false)
    this.bugs = this.bugs.filter((b) => !b.gone)
  }
}
