/*
 * Nebula Breach — table layout, physics and rules. No rendering in here.
 *
 * The table is simulated in 2D: x runs across, y runs up the table, and gravity
 * pulls toward -y. The renderer lifts it into 3D. Distances are table units
 * (the ball is half a unit wide) and speeds are units per second.
 */

export const BALL_R = 0.25
export const ARC = { x: 0.45, y: 15, r: 5.45 } // rounded top of the table
export const LEFT = -5
export const RIGHT = 5.9 // outer wall of the launch lane
export const LANE_X = 5 // wall between playfield and launch lane
export const LANE_FLOOR = 1.2
export const LANE_TOP = 14.6

const STEP = 1 / 600
const GRAVITY = 16
const MAX_SPEED = 42
const DRAIN_Y = -0.6
const BALLS = 3
const EXTRA_BALL_AT = 150000

const seg = (ax, ay, bx, by, r = 0.07, extra = {}) => ({ ax, ay, bx, by, r, e: 0.45, ...extra })
const mirror = (s) => ({ ...s, ax: -s.ax, bx: -s.bx })

const leftWalls = [
  seg(-4.1, 6.2, -4.1, 4.1), // inlane guide
  seg(-4.1, 4.1, -2.4, 3.05),
  seg(-5, 13.3, -4.45, 12.5), // wedge that throws the ball back toward the middle
  seg(-4.45, 12.5, -5, 12.3),
]

export const WALLS = [
  ...leftWalls,
  mirror(leftWalls[0]),
  mirror(leftWalls[1]),
  seg(5, 11.4, 4.5, 10.8),
  seg(4.5, 10.8, 5, 10.6),
  seg(LANE_X, -1, LANE_X, LANE_TOP),
  seg(3.5, 11.5, 3.5, 14), // spinner lane
  ...[-1.65, -0.55, 0.55, 1.65].map((x) => seg(x, 16.25, x, 17.1, 0.1)),
]

export const GATE = seg(LANE_X, LANE_TOP, RIGHT, 15.3, 0.05, { e: 0.2 })

const slingL = [
  [-3.2, 6.6],
  [-1.95, 4.05],
  [-3.2, 4.8],
]
export const SLINGS = [slingL, slingL.map(([x, y]) => [-x, y])]

export const BUMPERS = [
  { x: -1.7, y: 13.3, r: 0.75 },
  { x: 1.6, y: 13.6, r: 0.75 },
  { x: 0, y: 10.9, r: 0.75 },
]

export const LETTERS = ['S', 'H', 'A', 'Z', 'Y']
export const LETTER_TARGETS = LETTERS.map((ch, i) => ({ ch, ...seg(-4.9, 11.35 - i * 0.85, -4.9, 11.95 - i * 0.85, 0.1) }))
export const SHIELD_TARGETS = [0, 1, 2].map((i) => seg(4.83, 7.9 + i * 0.9, 4.83, 8.55 + i * 0.9, 0.1))
export const ROLLOVERS = [-1.1, 0, 1.1].map((x) => ({ x, y: 16.65 }))
export const VAULT = { x: -3.6, y: 14.3, r: 0.42 }
export const SPINNER = { x1: 3.5, x2: 5, y: 12.6 }

export const FLIPPER = { x: 2.3, y: 2.9, len: 1.75, r: 0.2, rest: -0.5, up: 0.52 }

const slingSegs = SLINGS.flatMap((p, side) => [
  seg(...p[0], ...p[1], 0.08, { sling: side }),
  seg(...p[1], ...p[2], 0.08),
  seg(...p[2], ...p[0], 0.08),
])

export class Table {
  /** emit(type, data) is called for everything the screen or speakers care about. */
  constructor(emit = () => {}) {
    this.emit = emit
    this.input = { left: false, right: false }
    this.flippers = [
      { side: 1, angle: FLIPPER.rest, vel: 0 },
      { side: -1, angle: FLIPPER.rest, vel: 0 },
    ]
    this.acc = 0
    this.reset()
  }

  reset() {
    this.balls = []
    this.queue = 0 // balls waiting to be auto-launched
    this.queueT = 0
    this.score = 0
    this.ballNo = 0
    this.ballsLeft = BALLS
    this.mult = 1
    this.level = 1 // bumper level
    this.charge = 0
    this.charging = false
    this.saver = 0
    this.saverArmed = false
    this.tilt = 0
    this.tilted = false
    this.extraGiven = false
    this.vaultHits = 0
    this.letters = LETTERS.map(() => false)
    this.shields = SHIELD_TARGETS.map(() => false)
    this.lanes = ROLLOVERS.map(() => false)
    this.spin = { angle: 0, vel: 0, turned: 0 }
    this.state = 'idle'
  }

  start() {
    this.reset()
    this.state = 'play'
    this.nextBall()
  }

  nextBall() {
    this.ballsLeft--
    this.ballNo++
    this.mult = 1
    this.tilted = false
    this.tilt = 0
    this.saver = 0
    this.saverArmed = true
    this.spawn(false)
    this.emit('ball', this.ballNo)
  }

  spawn(auto) {
    this.balls.push({ x: 5.48, y: LANE_FLOOR + BALL_R, vx: 0, vy: auto ? 30 + Math.random() * 3 : 0, out: false, held: 0, cool: 0, still: 0 })
    if (auto) this.emit('launch', 0.8)
  }

  get waiting() {
    return this.balls.find((b) => !b.out && b.y < LANE_FLOOR + 0.6 && Math.abs(b.vy) < 1)
  }

  press(side, down) {
    if (this.input[side] === down) return
    this.input[side] = down
    if (!down || this.state !== 'play' || this.tilted) return
    this.emit('flip', side)
    // flipping also moves the lit top lanes, so they can be lined up with the ball
    const l = this.lanes
    this.lanes = side === 'left' ? [l[1], l[2], l[0]] : [l[2], l[0], l[1]]
  }

  pull(down) {
    if (down) {
      if (this.state === 'play' && this.waiting) this.charging = true
      return
    }
    if (!this.charging) return
    this.charging = false
    const b = this.waiting
    if (b) {
      b.vy = 14 + 20 * this.charge
      this.emit('launch', this.charge)
    }
    this.charge = 0
  }

  nudge(dir) {
    if (this.state !== 'play' || this.tilted || !this.balls.some((b) => b.out)) return
    for (const b of this.balls) {
      if (!b.out || b.held) continue
      b.vx += dir * 2.6
      b.vy += 1.8
    }
    this.tilt += 1
    this.emit('nudge', dir)
    if (this.tilt > 3) {
      this.tilted = true
      this.saver = 0
      this.queue = 0
      this.emit('tilt')
    }
  }

  add(points) {
    if (this.tilted) return
    this.score += points * this.mult
    if (!this.extraGiven && this.score >= EXTRA_BALL_AT) {
      this.extraGiven = true
      this.ballsLeft++
      this.emit('extra')
    }
  }

  update(dt) {
    this.acc = Math.min(this.acc + dt, 0.05)
    while (this.acc >= STEP) {
      this.acc -= STEP
      this.step(STEP)
    }
  }

  step(dt) {
    if (this.charging) this.charge = Math.min(1, this.charge + dt / 1.1)
    this.tilt = Math.max(0, this.tilt - dt * 0.4)
    this.moveFlippers(dt)
    this.turnSpinner(dt)
    if (this.state !== 'play') return

    if (this.saver > 0) this.saver = Math.max(0, this.saver - dt)
    if (this.queue > 0) {
      this.queueT -= dt
      if (this.queueT <= 0 && !this.balls.some((b) => !b.out)) {
        this.queue--
        this.queueT = 0.7
        this.spawn(true)
      }
    }

    for (const b of this.balls) this.moveBall(b, dt)
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) this.bounceBalls(this.balls[i], this.balls[j])

    if (this.balls.some((b) => b.y < DRAIN_Y)) this.drain()
  }

  drain() {
    const lost = this.balls.filter((b) => b.y < DRAIN_Y).length
    this.balls = this.balls.filter((b) => b.y >= DRAIN_Y)
    if (this.saver > 0 && !this.tilted) {
      this.queue += lost
      this.emit('saved')
      return
    }
    if (this.balls.length || this.queue) return
    this.emit('drain')
    if (this.ballsLeft > 0) this.nextBall()
    else {
      this.state = 'over'
      this.charging = false
      this.charge = 0
      this.emit('over', this.score)
    }
  }

  moveFlippers(dt) {
    for (const f of this.flippers) {
      const on = this.state === 'play' && !this.tilted && (f.side === 1 ? this.input.left : this.input.right)
      const goal = on ? FLIPPER.up : FLIPPER.rest
      const before = f.angle
      const max = (on ? 20 : 11) * dt
      f.angle += Math.max(-max, Math.min(max, goal - f.angle))
      f.vel = (f.angle - before) / dt
    }
  }

  turnSpinner(dt) {
    const s = this.spin
    if (Math.abs(s.vel) < 0.05) return
    const d = s.vel * dt
    s.angle += d
    s.turned += Math.abs(d)
    s.vel *= 1 - 1.3 * dt
    if (Math.abs(s.vel) < 1) s.vel = 0
    if (s.turned > Math.PI) {
      s.turned -= Math.PI
      this.add(100)
      this.emit('spin')
    }
  }

  moveBall(b, dt) {
    if (b.cool > 0) b.cool -= dt
    if (b.held > 0) {
      b.held -= dt
      if (b.held <= 0) {
        b.held = 0
        b.cool = 0.8
        b.vx = 6 + Math.random() * 3
        b.vy = -3 - Math.random() * 3
        this.emit('eject')
      }
      return
    }

    b.vy -= GRAVITY * dt
    const sp = Math.hypot(b.vx, b.vy)
    if (sp > MAX_SPEED) {
      b.vx *= MAX_SPEED / sp
      b.vy *= MAX_SPEED / sp
    }
    const py = b.y
    b.x += b.vx * dt
    b.y += b.vy * dt

    // out of the launch lane: from here on the one-way gate is shut for this ball
    if (!b.out && (b.y > 15.9 || b.x < LANE_X - 0.4)) {
      b.out = true
      if (this.saverArmed) {
        this.saverArmed = false
        this.saver = 10
      }
    }

    // outer shell
    if (b.y > ARC.y) {
      const dx = b.x - ARC.x
      const dy = b.y - ARC.y
      const d = Math.hypot(dx, dy)
      if (d > ARC.r - BALL_R) bounce(b, -dx / d, -dy / d, d - (ARC.r - BALL_R), 0.3)
    } else {
      if (b.x < LEFT + BALL_R) bounce(b, 1, 0, LEFT + BALL_R - b.x, 0.45)
      if (b.x > RIGHT - BALL_R) bounce(b, -1, 0, b.x - (RIGHT - BALL_R), 0.3)
    }
    if (b.x > LANE_X && b.y < LANE_FLOOR + BALL_R) bounce(b, 0, 1, LANE_FLOOR + BALL_R - b.y, 0.2)

    for (const w of WALLS) hitSeg(b, w)
    if (b.out) hitSeg(b, GATE)

    for (const s of slingSegs) {
      const v = hitSeg(b, s)
      if (v > 1.2 && s.sling !== undefined && !this.tilted) {
        const nx = s.sling === 0 ? 0.9 : -0.9
        b.vx += nx * 10
        b.vy += 4.5
        this.add(50)
        this.emit('sling', s.sling)
      }
    }

    BUMPERS.forEach((p, i) => {
      const v = hitPoint(b, p.x, p.y, p.r, 0.6)
      if (v < 0 || this.tilted) return
      const d = Math.hypot(b.x - p.x, b.y - p.y)
      b.vx += ((b.x - p.x) / d) * 9
      b.vy += ((b.y - p.y) / d) * 9
      this.add(150 * this.level)
      this.emit('bumper', i)
    })

    LETTER_TARGETS.forEach((t, i) => hitSeg(b, t) > 1.5 && this.hitLetter(i))
    SHIELD_TARGETS.forEach((t, i) => hitSeg(b, t) > 1.5 && this.hitShield(i))
    for (const f of this.flippers) hitFlipper(b, f)

    ROLLOVERS.forEach((r, i) => {
      if (!this.lanes[i] && Math.hypot(b.x - r.x, b.y - r.y) < 0.4) this.hitLane(i)
    })

    if (b.x > SPINNER.x1 && b.x < SPINNER.x2 && (py - SPINNER.y) * (b.y - SPINNER.y) < 0) {
      this.spin.vel = b.vy * 2.2
      this.emit('spin')
    }

    if (b.cool <= 0 && !this.tilted && Math.hypot(b.x - VAULT.x, b.y - VAULT.y) < VAULT.r && Math.hypot(b.vx, b.vy) < 26) this.hitVault(b)

    // free a ball that has come to rest somewhere it should not
    if (b.out && b.y > 4 && Math.hypot(b.vx, b.vy) < 0.4) {
      b.still += dt
      if (b.still > 1.5) {
        b.still = 0
        b.vx = (Math.random() - 0.5) * 8
        b.vy = 5
      }
    } else b.still = 0
  }

  hitLetter(i) {
    if (this.letters[i]) return this.add(100)
    if (this.tilted) return
    this.letters[i] = true
    this.add(750)
    this.emit('letter', i)
    if (this.letters.every(Boolean)) {
      this.letters.fill(false)
      this.add(7500)
      this.mult = Math.min(6, this.mult + 1)
      this.emit('decrypted', this.mult)
    }
  }

  hitShield(i) {
    if (this.shields[i]) return this.add(100)
    if (this.tilted) return
    this.shields[i] = true
    this.add(500)
    this.emit('shield', i)
    if (this.shields.every(Boolean)) {
      this.shields.fill(false)
      this.add(3000)
      this.saver = Math.max(this.saver, 15)
      this.emit('firewall')
    }
  }

  hitLane(i) {
    if (this.tilted) return
    this.lanes[i] = true
    this.add(500)
    this.emit('lane', i)
    if (this.lanes.every(Boolean)) {
      this.lanes.fill(false)
      this.add(3000)
      this.level = Math.min(4, this.level + 1)
      this.emit('overclock', this.level)
    }
  }

  hitVault(b) {
    b.x = VAULT.x
    b.y = VAULT.y
    b.vx = b.vy = 0
    b.held = 1.1
    this.add(2500)
    if (this.balls.length > 1) return this.emit('vault', 0)
    this.vaultHits++
    if (this.vaultHits === 3) {
      this.vaultHits = 0
      this.queue += 2
      this.queueT = 0.8
      this.saver = Math.max(this.saver, 12)
      this.emit('breach')
    } else this.emit('vault', 3 - this.vaultHits)
  }

  bounceBalls(a, b) {
    if (a.held || b.held) return
    const dx = b.x - a.x
    const dy = b.y - a.y
    const d = Math.hypot(dx, dy)
    if (d >= BALL_R * 2 || d === 0) return
    const nx = dx / d
    const ny = dy / d
    const push = (BALL_R * 2 - d) / 2
    a.x -= nx * push
    a.y -= ny * push
    b.x += nx * push
    b.y += ny * push
    const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
    if (v >= 0) return
    const j = v * 0.95
    a.vx += j * nx
    a.vy += j * ny
    b.vx -= j * nx
    b.vy -= j * ny
  }
}

/* ───────────── collision helpers ───────────── */

/** Push the ball out along n and reflect it. Returns the impact speed (0 if it was already leaving). */
function bounce(b, nx, ny, depth, e, sx = 0, sy = 0) {
  b.x += nx * depth
  b.y += ny * depth
  const vn = (b.vx - sx) * nx + (b.vy - sy) * ny
  if (vn >= 0) return 0
  const k = (1 + (vn < -0.8 ? e : 0)) * vn
  b.vx -= k * nx
  b.vy -= k * ny
  return -vn
}

/** Returns impact speed, or -1 when there is no contact. */
function hitPoint(b, x, y, r, e, surface) {
  const dx = b.x - x
  const dy = b.y - y
  const min = BALL_R + r
  const d2 = dx * dx + dy * dy
  if (d2 >= min * min || d2 === 0) return -1
  const d = Math.sqrt(d2)
  const s = surface ? surface(x, y) : null
  return bounce(b, dx / d, dy / d, min - d, e, s ? s[0] : 0, s ? s[1] : 0)
}

function closest(b, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy)))
  return [ax + dx * t, ay + dy * t]
}

function hitSeg(b, s) {
  const [x, y] = closest(b, s.ax, s.ay, s.bx, s.by)
  return hitPoint(b, x, y, s.r, s.e)
}

function hitFlipper(b, f) {
  const px = -FLIPPER.x * f.side
  const tx = px + Math.cos(f.angle) * FLIPPER.len * f.side
  const ty = FLIPPER.y + Math.sin(f.angle) * FLIPPER.len
  const [x, y] = closest(b, px, FLIPPER.y, tx, ty)
  const w = f.vel * f.side
  hitPoint(b, x, y, FLIPPER.r, 0.35, (cx, cy) => [-w * (cy - FLIPPER.y), w * (cx - px)])
}
