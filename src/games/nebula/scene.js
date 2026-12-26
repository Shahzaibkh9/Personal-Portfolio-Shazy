import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { lowPower, reducedMotion } from '../../env'
import { ARC, BALL_R, BUMPERS, FLIPPER, GATE, LANE_X, LEFT, LETTER_TARGETS, RIGHT, ROLLOVERS, SHIELD_TARGETS, SLINGS, SPINNER, VAULT, WALLS } from './table'

/*
 * 3D view of the table. Everything is built with x across, y up the table and
 * z rising out of it; the root group then lays the table flat in the world.
 */

const C = { violet: 0x8b5cff, pink: 0xff3d9a, mint: 0x2bffc6, amber: 0xffb02e, hull: 0x1c1535 }
const BOTTOM = -1
const PARTICLES = 240
const css = (hex) => `#${hex.toString(16).padStart(6, '0')}`

const metal = (color, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.32, ...o })
const glow = (color, i = 0.5) => new THREE.MeshStandardMaterial({ color: 0x0c0818, emissive: color, emissiveIntensity: i, roughness: 0.5 })

/** Rounded bar between two points, standing `h` tall. */
function bar(s, h, mat, grow = 0) {
  const len = Math.hypot(s.bx - s.ax, s.by - s.ay)
  const r = s.r + grow
  const sh = new THREE.Shape()
  sh.absarc(0, 0, r, Math.PI / 2, (Math.PI * 3) / 2)
  sh.absarc(len, 0, r, -Math.PI / 2, Math.PI / 2)
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 8 }), mat)
  m.position.set(s.ax, s.ay, 0)
  m.rotation.z = Math.atan2(s.by - s.ay, s.bx - s.ax)
  m.castShadow = m.receiveShadow = true
  return m
}

function outline(grow, Kind = THREE.Shape) {
  const p = new Kind()
  p.moveTo(LEFT - grow, BOTTOM - grow)
  p.lineTo(RIGHT + grow, BOTTOM - grow)
  p.lineTo(RIGHT + grow, ARC.y)
  p.absarc(ARC.x, ARC.y, ARC.r + grow, 0, Math.PI)
  p.lineTo(LEFT - grow, BOTTOM - grow)
  return p
}

/* ───────────── painted playfield ───────────── */
const W = RIGHT - LEFT
const H = ARC.y + ARC.r - BOTTOM

function playfield() {
  const k = 92
  const c = document.createElement('canvas')
  c.width = Math.round(W * k)
  c.height = Math.round(H * k)
  const g = c.getContext('2d')
  const X = (x) => (x - LEFT) * k
  const Y = (y) => (H - (y - BOTTOM)) * k

  const base = g.createLinearGradient(0, 0, 0, c.height)
  base.addColorStop(0, '#1d0f45')
  base.addColorStop(0.55, '#0f0a2b')
  base.addColorStop(1, '#2a0d3f')
  g.fillStyle = base
  g.fillRect(0, 0, c.width, c.height)

  const cloud = (x, y, r, color) => {
    const f = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * k)
    f.addColorStop(0, color)
    f.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = f
    g.fillRect(0, 0, c.width, c.height)
  }
  cloud(-2.5, 14, 6, 'rgba(255,61,154,.30)')
  cloud(3, 10, 6, 'rgba(139,92,255,.34)')
  cloud(-1, 6.5, 5, 'rgba(43,255,198,.16)')
  cloud(0, 0, 5, 'rgba(255,61,154,.22)')

  // star field, repeatable so the table always looks the same
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.6})`
    g.beginPath()
    g.arc(rnd() * c.width, rnd() * c.height, rnd() * 1.9 + 0.3, 0, 7)
    g.fill()
  }

  // circuit traces radiating from the central lock
  g.lineWidth = 3
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    const r1 = 1.75
    const r2 = 2.5 + (i % 3) * 0.55
    const x2 = Math.cos(a) * r2
    const y2 = 7.6 + Math.sin(a) * r2
    g.strokeStyle = g.fillStyle = i % 2 ? 'rgba(43,255,198,.45)' : 'rgba(255,61,154,.45)'
    g.beginPath()
    g.moveTo(X(Math.cos(a) * r1), Y(7.6 + Math.sin(a) * r1))
    g.lineTo(X(x2), Y(y2))
    g.stroke()
    g.beginPath()
    g.arc(X(x2), Y(y2), 6, 0, 7)
    g.fill()
  }
  const ring = (r, color, w, dash = []) => {
    g.strokeStyle = color
    g.lineWidth = w
    g.setLineDash(dash)
    g.beginPath()
    g.arc(X(0), Y(7.6), r * k, 0, 7)
    g.stroke()
    g.setLineDash([])
  }
  ring(1.75, css(C.violet), 6)
  ring(1.5, 'rgba(255,255,255,.35)', 3, [10, 14])

  const text = (str, x, y, size, color, rot = 0) => {
    g.save()
    g.translate(X(x), Y(y))
    g.rotate(rot)
    g.font = `800 ${size * k}px "JetBrains Mono", monospace`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = color
    g.fillText(str, 0, 0)
    g.restore()
  }
  text('NEBULA', 0, 7.95, 0.62, '#ffffff')
  text('BREACH', 0, 7.25, 0.62, css(C.mint))
  text('VAULT', VAULT.x, VAULT.y - 0.85, 0.32, css(C.amber))
  text('FIREWALL', 4.15, 9.1, 0.3, css(C.mint), -Math.PI / 2)
  text('OVERCLOCK', 0, 15.75, 0.32, css(C.violet))

  // arrows up the spinner lane
  g.strokeStyle = 'rgba(255,176,46,.7)'
  g.lineWidth = 7
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.moveTo(X(3.9), Y(11.35 + i * 0.35))
    g.lineTo(X(4.25), Y(11.6 + i * 0.35))
    g.lineTo(X(4.6), Y(11.35 + i * 0.35))
    g.stroke()
  }

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  // ShapeGeometry uses raw x/y as uv, so map table units onto the canvas
  t.repeat.set(1 / W, 1 / H)
  t.offset.set(-LEFT / W, -BOTTOM / H)
  return t
}

function letterTexture(ch) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.font = '800 104px "JetBrains Mono", monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#fff'
  g.fillText(ch, 64, 70)
  return new THREE.CanvasTexture(c)
}

export class Scene {
  constructor(canvas, table) {
    this.table = table
    this.flash = {} // short-lived highlights by name, 1 → 0
    this.shake = 0
    this.time = 0

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = (this.scene = new THREE.Scene())
    scene.background = new THREE.Color(0x05030f)
    const pm = new THREE.PMREMGenerator(r)
    this.env = pm.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = this.env.texture
    scene.environmentIntensity = 0.45
    pm.dispose()
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400)

    this.root = new THREE.Group()
    this.root.rotation.x = -Math.PI / 2
    scene.add(this.root)

    this.lights()
    this.buildShell()
    this.buildParts()
    this.buildParticles()

    if (!lowPower) {
      this.composer = new EffectComposer(r)
      this.composer.addPass(new RenderPass(scene, this.camera))
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.82))
      this.composer.addPass(new OutputPass())
    }
  }

  lights() {
    this.scene.add(new THREE.HemisphereLight(0xb9a8ff, 0x140a2a, 0.9))
    const sun = new THREE.DirectionalLight(0xffffff, 2.2)
    sun.position.set(-7, 24, -4)
    sun.target.position.set(0.5, 0, -10)
    sun.castShadow = true
    sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048)
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 })
    sun.shadow.bias = -0.0005
    sun.shadow.normalBias = 0.03
    this.scene.add(sun, sun.target)
  }

  buildShell() {
    const floor = new THREE.Mesh(new THREE.ShapeGeometry(outline(0), 48), new THREE.MeshStandardMaterial({ map: playfield(), roughness: 0.55, metalness: 0, envMapIntensity: 0.35 }))
    floor.receiveShadow = true
    this.root.add(floor)

    const rim = outline(0.42)
    rim.holes.push(outline(0, THREE.Path))
    const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(rim, { depth: 1.7, bevelEnabled: false, curveSegments: 48 }), metal(C.hull))
    wall.position.z = -0.8
    wall.castShadow = wall.receiveShadow = true
    this.root.add(wall)

    // neon line along the top of the rim
    const pts = [new THREE.Vector3(LEFT - 0.2, BOTTOM - 0.2, 0.94), new THREE.Vector3(LEFT - 0.2, ARC.y, 0.94)]
    for (let i = 1; i < 40; i++) {
      const a = Math.PI - (i / 40) * Math.PI
      pts.push(new THREE.Vector3(ARC.x + Math.cos(a) * (ARC.r + 0.2), ARC.y + Math.sin(a) * (ARC.r + 0.2), 0.94))
    }
    pts.push(new THREE.Vector3(RIGHT + 0.2, ARC.y, 0.94), new THREE.Vector3(RIGHT + 0.2, BOTTOM - 0.2, 0.94))
    this.neon = glow(C.pink, 1.4)
    this.root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 220, 0.055, 6), this.neon))

    const wallMat = metal(0x4b3f86)
    const edge = glow(C.violet, 1.1)
    for (const s of [...WALLS, GATE]) {
      this.root.add(bar(s, 0.62, wallMat))
      const top = bar(s, 0.05, edge, -s.r * 0.35)
      top.position.z = 0.62
      top.castShadow = false
      this.root.add(top)
    }

    // backdrop: stars and drifting crystal shards below the table
    const n = 900
    const p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.random() - 0.5) * 160
      p[i * 3 + 1] = -12 - Math.random() * 60
      p[i * 3 + 2] = (Math.random() - 0.6) * 160
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(p, 3))
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfc4ff, size: 0.22, transparent: true, opacity: 0.8 }))
    this.scene.add(this.stars)
    this.shards = new THREE.Group()
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.6 + Math.random() * 1.3), metal(i % 2 ? 0x2c1748 : 0x17333f, { flatShading: true }))
      m.scale.y = 1.8
      const side = i % 2 ? 1 : -1
      m.position.set(side * (11 + Math.random() * 14), -14 - Math.random() * 12, 4 - Math.random() * 34)
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0)
      this.shards.add(m)
    }
    this.scene.add(this.shards)
  }

  buildParts() {
    const add = (geo, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(geo, mat)
      m.position.set(x, y, z)
      m.castShadow = shadow
      m.receiveShadow = shadow
      this.root.add(m)
      return m
    }
    const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n).rotateX(Math.PI / 2)

    // bumpers: a reactor base with a floating crystal
    const hues = [C.pink, C.mint, C.amber]
    this.bumpers = BUMPERS.map((b, i) => {
      const mat = glow(hues[i], 0.9)
      add(cyl(b.r * 0.86, b.r, 0.5), metal(0x3a2f6b), b.x, b.y, 0.25)
      const ring = add(new THREE.TorusGeometry(b.r * 0.84, 0.09, 10, 40), mat, b.x, b.y, 0.54, false)
      const gem = add(new THREE.OctahedronGeometry(0.42), new THREE.MeshStandardMaterial({ color: hues[i], emissive: hues[i], emissiveIntensity: 0.5, metalness: 0.2, roughness: 0.15, flatShading: true }), b.x, b.y, 1.05)
      return { ring, gem, mat }
    })

    this.slings = SLINGS.map((p) => {
      const sh = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)))
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.05, bevelSegments: 2 }), metal(0x3a2f6b))
      m.castShadow = m.receiveShadow = true
      this.root.add(m)
      const mat = glow(C.pink, 0.8)
      const band = bar({ ax: p[0][0], ay: p[0][1], bx: p[1][0], by: p[1][1], r: 0.09 }, 0.16, mat)
      band.position.z = 0.46
      this.root.add(band)
      return mat
    })

    const target = (t, color) => {
      const mat = glow(color, 0.25)
      this.root.add(bar(t, 0.6, mat))
      return mat
    }
    this.letters = LETTER_TARGETS.map((t) => {
      const mat = target(t, C.amber)
      const label = new THREE.MeshBasicMaterial({ map: letterTexture(t.ch), color: C.amber, transparent: true, depthWrite: false })
      add(new THREE.PlaneGeometry(0.62, 0.62), label, t.ax + 0.6, (t.ay + t.by) / 2, 0.015, false)
      return { mat, label }
    })
    this.shields = SHIELD_TARGETS.map((t) => target(t, C.mint))
    this.lanes = ROLLOVERS.map((r) => {
      const mat = glow(C.violet, 0.3)
      add(new THREE.CircleGeometry(0.26, 24), mat, r.x, r.y, 0.015, false)
      return mat
    })

    add(new THREE.CircleGeometry(VAULT.r, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }), VAULT.x, VAULT.y, 0.012, false)
    this.vaultMat = glow(C.amber, 1)
    this.vault = add(new THREE.TorusGeometry(VAULT.r + 0.04, 0.06, 8, 6), this.vaultMat, VAULT.x, VAULT.y, 0.06, false)

    this.spinner = add(new THREE.BoxGeometry(SPINNER.x2 - SPINNER.x1 - 0.3, 0.05, 0.5), metal(C.amber, { roughness: 0.25 }), (SPINNER.x1 + SPINNER.x2) / 2, SPINNER.y, 0.75)

    this.flippers = [1, -1].map((side) => {
      const g = new THREE.Group()
      const s = { ax: 0, ay: 0, bx: FLIPPER.len, by: 0, r: FLIPPER.r }
      g.add(bar(s, 0.42, metal(0xe9e4ff, { metalness: 0.3 })))
      const top = bar(s, 0.05, glow(C.mint, 1), -0.08)
      top.position.z = 0.42
      g.add(top)
      g.position.set(-FLIPPER.x * side, FLIPPER.y, 0.06)
      this.root.add(g)
      return g
    })

    this.plunger = new THREE.Group()
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 12), metal(0xd8d2f5))
    rod.position.y = -0.95
    this.plunger.add(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 24), glow(C.pink, 0.9)), rod)
    this.root.add(this.plunger)
    this.plunger.position.set((LANE_X + RIGHT) / 2 + 0.03, 1.1, 0.28)

    const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.08, envMapIntensity: 2.6 })
    const ballGeo = new THREE.SphereGeometry(BALL_R, 32, 20)
    this.balls = [0, 1, 2, 3, 4].map(() => add(ballGeo, ballMat, 0, 0, BALL_R))
  }

  buildParticles() {
    const geo = new THREE.BufferGeometry()
    this.pPos = new Float32Array(PARTICLES * 3).fill(-999)
    this.pCol = new Float32Array(PARTICLES * 3)
    this.pVel = new Float32Array(PARTICLES * 3)
    this.pLife = new Float32Array(PARTICLES)
    this.pNext = 0
    geo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(this.pCol, 3))
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    this.particles.frustumCulled = false
    this.root.add(this.particles)
  }

  burst(x, y, hex, n = 14) {
    const c = new THREE.Color(hex)
    for (let k = 0; k < n; k++) {
      const i = this.pNext
      this.pNext = (i + 1) % PARTICLES
      const a = Math.random() * Math.PI * 2
      const v = 2 + Math.random() * 5
      this.pPos.set([x, y, 0.5], i * 3)
      this.pVel.set([Math.cos(a) * v, Math.sin(a) * v, 2 + Math.random() * 4], i * 3)
      this.pCol.set([c.r, c.g, c.b], i * 3)
      this.pLife[i] = 0.7
    }
  }

  /** React to a table event with light, sparks and shake. */
  onEvent(type, d) {
    const f = this.flash
    if (type === 'bumper') {
      f[`b${d}`] = 1
      this.burst(BUMPERS[d].x, BUMPERS[d].y, [C.pink, C.mint, C.amber][d], 8)
      this.shake = Math.max(this.shake, 0.25)
    } else if (type === 'sling') f[`s${d}`] = 1
    else if (type === 'letter') this.burst(-4.6, LETTER_TARGETS[d].ay + 0.3, C.amber)
    else if (type === 'shield') this.burst(4.6, SHIELD_TARGETS[d].ay + 0.3, C.mint)
    else if (type === 'lane') this.burst(ROLLOVERS[d].x, ROLLOVERS[d].y, C.violet)
    else if (type === 'vault' || type === 'breach') {
      f.vault = 1
      this.burst(VAULT.x, VAULT.y, C.amber, 24)
    } else if (type === 'nudge') this.shake = 1
    if (['decrypted', 'firewall', 'overclock', 'breach', 'extra'].includes(type)) {
      f.neon = 1
      this.shake = Math.max(this.shake, 0.6)
      for (let i = 0; i < 4; i++) this.burst(-3 + i * 2, 6 + i * 2, [C.pink, C.mint, C.amber, C.violet][i], 18)
    }
  }

  /** Watch the frame rate and shed the expensive extras one at a time on slow machines. */
  adapt(dt) {
    this.slow = dt > 0.024 ? (this.slow || 0) + dt : Math.max(0, (this.slow || 0) - dt * 2)
    if (this.slow < 1.5 || !this.size) return
    this.slow = 0
    if (this.renderer.getPixelRatio() > 1) this.renderer.setPixelRatio(1)
    else if (this.composer) {
      this.composer.passes.forEach((p) => p.dispose?.())
      this.composer.dispose()
      this.composer = null
    } else if (this.renderer.shadowMap.autoUpdate) {
      // keep the table's own shadows, stop redrawing them every frame
      this.renderer.shadowMap.autoUpdate = false
      this.balls.forEach((b) => (b.castShadow = false))
      this.renderer.shadowMap.needsUpdate = true
    } else return
    this.resize(...this.size)
  }

  /** Frame the whole table inside the free area; insets are pixels covered by the HUD. */
  resize(w, h, inset) {
    this.size = [w, h, inset]
    this.renderer.setSize(w, h, false)
    this.composer?.setPixelRatio(this.renderer.getPixelRatio())
    this.composer?.setSize(w, h)
    const cam = this.camera
    cam.aspect = w / h
    cam.updateProjectionMatrix()

    const tall = h > w
    const pitch = tall ? 1.13 : 0.98
    const target = new THREE.Vector3(ARC.x, 0, -9)
    const corners = []
    for (const [x, y] of [[LEFT - 0.42, BOTTOM - 0.42], [RIGHT + 0.42, BOTTOM - 0.42], [LEFT - 0.42, ARC.y], [RIGHT + 0.42, ARC.y], [ARC.x, ARC.y + ARC.r + 0.42]])
      for (const z of [0, 0.95]) corners.push(new THREE.Vector3(x, z, -y))

    const box = (dist) => {
      cam.position.set(target.x, Math.sin(pitch) * dist, target.z + Math.cos(pitch) * dist)
      cam.lookAt(target)
      cam.updateMatrixWorld()
      const b = new THREE.Box2()
      for (const c of corners) {
        const p = c.clone().project(cam)
        b.expandByPoint(new THREE.Vector2(p.x, p.y))
      }
      return b
    }
    const freeW = 2 * (1 - (inset.left + inset.right) / w)
    const freeH = 2 * (1 - (inset.top + inset.bottom) / h)
    let lo = 14
    let hi = 160
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      const s = box(mid).getSize(new THREE.Vector2())
      if (s.x > freeW || s.y > freeH) lo = mid
      else hi = mid
    }
    const mid = box(hi).getCenter(new THREE.Vector2())
    // slide the picture (without changing perspective) so the table sits in the free area
    cam.projectionMatrix.elements[8] -= (inset.left - inset.right) / w - mid.x
    cam.projectionMatrix.elements[9] -= (inset.bottom - inset.top) / h - mid.y
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    this.home = cam.position.clone()
  }

  render(dt) {
    const t = this.table
    const f = this.flash
    this.time += dt
    this.adapt(dt)
    for (const k in f) f[k] = Math.max(0, f[k] - dt * 5)
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4)

    this.balls.forEach((m, i) => {
      const b = t.balls[i]
      m.visible = !!b
      if (b) m.position.set(b.x, b.y, b.held ? BALL_R - 0.35 : BALL_R)
    })
    this.flippers.forEach((g, i) => (g.rotation.z = i === 0 ? t.flippers[0].angle : Math.PI - t.flippers[1].angle))
    this.plunger.position.y = 1.1 - t.charge * 0.9
    this.spinner.rotation.x = t.spin.angle

    this.bumpers.forEach((b, i) => {
      const k = f[`b${i}`] || 0
      b.mat.emissiveIntensity = 0.7 + t.level * 0.2 + k * 3
      b.gem.material.emissiveIntensity = 0.5 + k * 2
      b.gem.rotation.z = this.time * 0.8 + i
      b.gem.position.z = 1.05 + Math.sin(this.time * 2 + i) * 0.06 + k * 0.25
      b.ring.scale.setScalar(1 + k * 0.12)
    })
    this.slings.forEach((m, i) => (m.emissiveIntensity = 0.7 + (f[`s${i}`] || 0) * 3))
    this.letters.forEach((l, i) => {
      l.mat.emissiveIntensity = t.letters[i] ? 1.7 : 0.25
      l.label.opacity = t.letters[i] ? 1 : 0.35
    })
    this.shields.forEach((m, i) => (m.emissiveIntensity = t.shields[i] ? 1.6 : 0.25))
    this.lanes.forEach((m, i) => (m.emissiveIntensity = t.lanes[i] ? 2 : 0.25))
    this.vault.rotation.z = this.time * (0.5 + t.vaultHits)
    this.vaultMat.emissiveIntensity = 0.6 + t.vaultHits * 0.5 + pulse * 0.3 + (f.vault || 0) * 3
    this.neon.emissiveIntensity = t.tilted ? 0.1 : 1.2 + (f.neon || 0) * 2.5

    for (let i = 0; i < PARTICLES; i++) {
      if (this.pLife[i] <= 0) continue
      this.pLife[i] -= dt
      const j = i * 3
      if (this.pLife[i] <= 0) {
        this.pPos[j] = -999
        continue
      }
      this.pVel[j + 2] -= 12 * dt
      for (let a = 0; a < 3; a++) this.pPos[j + a] += this.pVel[j + a] * dt
    }
    this.particles.geometry.attributes.position.needsUpdate = true
    this.particles.geometry.attributes.color.needsUpdate = true

    if (!reducedMotion) {
      this.stars.rotation.y = this.time * 0.006
      this.shards.children.forEach((m, i) => (m.rotation.y += dt * (0.1 + (i % 4) * 0.05)))
    }
    this.shake = Math.max(0, this.shake - dt * 4)
    if (this.home) {
      this.camera.position.copy(this.home)
      if (this.shake && !reducedMotion) {
        this.camera.position.x += Math.sin(this.time * 70) * 0.14 * this.shake
        this.camera.position.z += Math.cos(this.time * 61) * 0.1 * this.shake
      }
    }
    if (this.composer) this.composer.render(dt)
    else this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.scene.traverse((o) => {
      o.geometry?.dispose()
      const m = o.material
      if (m) {
        m.map?.dispose()
        m.dispose()
      }
    })
    this.composer?.passes.forEach((p) => p.dispose?.())
    this.composer?.dispose()
    this.env.dispose()
    this.renderer.dispose()
  }
}
