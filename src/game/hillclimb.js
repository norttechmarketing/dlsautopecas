// DLS Hill Climb — motor do jogo (canvas 2D, física Verlet). Sem dependências.
export const METER = 25 // px por metro
export const TIERS = [{ m: 200, p: 3 }, { m: 500, p: 5 }, { m: 1000, p: 8 }, { m: 2000, p: 10 }]
export const tierFor = m => TIERS.filter(t => m >= t.m).pop() || null

const START_X = 120
// terreno: plano no começo e cada vez mais acidentado
export function groundY(x) {
  // inclinação máxima cresce com a distância: ~0,66 no início, ~0,88 a partir de 1.500 m (sempre vencível com técnica)
  const k = Math.min(1, Math.max(0, (x - 220) / 600)), m = Math.max(0, x) / METER
  const c = (0.66 + 0.22 * Math.min(1, m / 1500)) / 0.78
  const bump = Math.min(1, Math.max(0, (m - 250) / 1200))
  return 420 - k * c * (110 * Math.sin(x / 520) + 58 * Math.sin(x / 200 + 2) + 20 * Math.sin(x / 80 + 1) + 8 * bump * Math.sin(x / 37))
}
const slope = x => (groundY(x + 1) - groundY(x - 1)) / 2

const SUB = 4, G = 0.012, ACC = 0.0085, VMAX = 2.5, BRK = 0.014, VREV = -1.1, ROT = 0.00042
const WR = 15 // raio da roda

function P(x, y, m = 1) { return { x, y, px: x, py: y, im: 1 / m } }

export function createGame() {
  const s = { pts: {}, links: [], fuel: 100, dist: 0, best: 0, over: null, gas: false, brake: false, t: 0, wa: [0, 0], idleOut: 0, flip: 0, cans: [], touching: [false, false], camX: 0, camY: 0, shake: 0, particles: [] }
  const cx = START_X, cy = groundY(START_X) - 40
  const def = { R: [-38, -2], F: [38, -2], RT: [-30, -30], FT: [20, -30], H: [-6, -48], W0: [-34, 16], W1: [34, 16] }
  for (const [k, [dx, dy]] of Object.entries(def)) s.pts[k] = P(cx + dx, cy + dy, k[0] === 'W' ? 2.2 : 1)
  const L = (a, b, k) => { const A = s.pts[a], B = s.pts[b]; s.links.push({ a: A, b: B, len: Math.hypot(A.x - B.x, A.y - B.y), k }) }
  const body = ['R', 'F', 'RT', 'FT', 'H']
  for (let i = 0; i < body.length; i++) for (let j = i + 1; j < body.length; j++) L(body[i], body[j], 1)
  L('W0', 'R', 0.32); L('W0', 'F', 0.22); L('W1', 'F', 0.32); L('W1', 'R', 0.22); L('W0', 'W1', 0.18); L('W0', 'RT', 0.12); L('W1', 'FT', 0.12)
  for (let m = 160; m < 6000; m += m < 600 ? 220 : m < 1200 ? 250 : 280) s.cans.push({ x: m * METER + START_X, got: false })
  s.camX = cx; s.camY = cy
  return s
}

const center = s => { const { R, F } = s.pts; return { x: (R.x + F.x) / 2, y: (R.y + F.y) / 2 } }

function substep(s) {
  const pts = Object.values(s.pts)
  const gas = s.gas && s.fuel > 0, brk = s.brake
  // integração
  for (const p of pts) { const vx = (p.x - p.px) * 0.999, vy = (p.y - p.py) * 0.999; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G }
  // giro (no ar forte, no chão fraco)
  const air = !s.touching[0] && !s.touching[1]
  const w = (gas ? -ROT : 0) + (brk ? ROT : 0)
  if (w) {
    const c = center(s), f = air ? 1 : 0.25
    for (const p of pts) { const rx = p.x - c.x, ry = p.y - c.y; p.px += ry * w * f; p.py -= rx * w * f }
  }
  // restrições
  for (let it = 0; it < 5; it++) {
    for (const l of s.links) {
      const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d = Math.hypot(dx, dy) || 1e-6, diff = (d - l.len) / d * l.k, sum = l.a.im + l.b.im
      const ox = dx * diff, oy = dy * diff
      l.a.x += ox * l.a.im / sum; l.a.y += oy * l.a.im / sum; l.b.x -= ox * l.b.im / sum; l.b.y -= oy * l.b.im / sum
    }
  }
  // rodas x chão
  ;['W0', 'W1'].forEach((k, i) => {
    const p = s.pts[k], gp = slope(p.x), len = Math.hypot(gp, 1), nx = gp / len, ny = -1 / len
    const dist = (groundY(p.x) - p.y) / len
    s.touching[i] = dist < WR + 1.5
    if (dist < WR) {
      const pen = WR - dist; p.x += nx * pen; p.y += ny * pen
      const tx = 1 / len, ty = gp / len
      let vx = p.x - p.px, vy = p.y - p.py, vn = vx * nx + vy * ny, vt = vx * tx + vy * ty
      if (vn < 0) vn = -vn * 0.08
      if (gas && vt < VMAX) vt = Math.min(VMAX, vt + ACC)
      else if (brk) vt = vt > 0 ? Math.max(0, vt - BRK) : Math.max(VREV, vt - ACC * 0.6)
      else vt *= 0.9985
      p.px = p.x - (vt * tx + vn * nx); p.py = p.y - (vt * ty + vn * ny)
    }
    s.wa[i] += ((p.x - p.px) * (1 / len) + (p.y - p.py) * (gp / len)) / WR
  })
  // carroceria não atravessa o chão
  for (const k of ['R', 'F', 'RT', 'FT']) {
    const p = s.pts[k], gy = groundY(p.x) - 2
    if (p.y > gy) { p.y = gy; p.px = p.x - (p.x - p.px) * 0.6; p.py = p.y }
  }
}

// avança um quadro (60 fps). Retorna eventos para a interface.
export function step(s) {
  if (s.over) return
  for (let i = 0; i < SUB; i++) substep(s)
  s.t++
  const c = center(s), v = Math.hypot(c.x - (s.pts.R.px + s.pts.F.px) / 2, c.y - (s.pts.R.py + s.pts.F.py) / 2)
  s.dist = Math.max(s.dist, Math.floor((c.x - START_X) / METER))
  s.fuel = Math.max(0, s.fuel - (s.gas && s.fuel > 0 ? 0.1 : 0.025))
  for (const can of s.cans) if (!can.got && Math.abs(can.x - c.x) < 34 && Math.abs(groundY(can.x) - 22 - c.y) < 60) { can.got = true; s.fuel = 100; burst(s, can.x, groundY(can.x) - 24, '#ffc53d') }
  // poeira
  if (s.gas && s.fuel > 0 && (s.touching[0] || s.touching[1]) && s.t % 2 === 0) { const w = s.pts.W0; s.particles.push({ x: w.x - 12, y: w.y + 8, vx: -0.6 - Math.random() * 2, vy: -1 - Math.random() * 1.8, l: 28 }) }
  s.particles = s.particles.filter(p => (p.x += p.vx, p.y += p.vy, p.vy += 0.12, --p.l > 0))
  // fim: capotou
  const H = s.pts.H
  if (H.y > groundY(H.x) - 6) { s.over = 'crash'; s.shake = 14; burst(s, H.x, H.y, '#ff5a4f') }
  // fim: virou de costas/em pé e não volta
  const ang = Math.atan2(s.pts.F.y - s.pts.R.y, s.pts.F.x - s.pts.R.x)
  if (Math.abs(ang) > 1.65 && v < 0.6) { if (++s.flip > 75) { s.over = 'crash'; s.shake = 10 } } else s.flip = 0
  // fim: sem combustível e parado
  if (s.fuel <= 0 && v < 0.12) { if (++s.idleOut > 80) s.over = 'fuel' } else s.idleOut = 0
  // câmera
  s.camX += (c.x + (s.lead || 120) - s.camX) * 0.1; s.camY += (c.y - 40 - s.camY) * 0.08
  if (s.shake > 0) s.shake *= 0.9
}
function burst(s, x, y, col) { for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, sp = 1 + Math.random() * 3; s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, l: 40, c: col, solid: true }) } }

// ===== desenho (estilo cartoon) =====
const OUT = '#1d1d1b'
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }
export function draw(ctx, s, W, H) {
  const z = Math.max(0.88, Math.min(1.65, H / 430, W / 520))
  s.lead = W * 0.16 / z
  const sh = s.shake > 0.5 ? (Math.random() - 0.5) * s.shake : 0
  const ox = W * 0.5 - s.camX * z + sh, oy = H * 0.56 - s.camY * z
  // céu
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#12bdf5'); sky.addColorStop(1, '#a8ecff')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H)
  clouds(ctx, W, H, s.camX * 0.08 + s.t * 0.15)
  // morros ao fundo
  bgHills(ctx, W, H, s.camX * 0.18, 0.66, 60, 0.0045, '#8fe06a', '#6cc94a')
  bgHills(ctx, W, H, s.camX * 0.36, 0.76, 46, 0.0075, '#5fc23d', '#47a52b')
  ctx.save(); ctx.translate(ox, oy); ctx.scale(z, z)
  const x0 = (s.camX - W * 0.5 / z) - 60, x1 = x0 + W / z + 120, bottom = s.camY + H / z + 200
  // terra
  ctx.beginPath(); ctx.moveTo(x0, bottom)
  for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, groundY(x))
  ctx.lineTo(x1, bottom); ctx.closePath()
  const dirt = ctx.createLinearGradient(0, s.camY - 60, 0, s.camY + 420); dirt.addColorStop(0, '#b0642b'); dirt.addColorStop(1, '#6e3a17')
  ctx.fillStyle = dirt; ctx.fill()
  // pedras/manchas na terra
  ctx.save(); ctx.clip()
  for (let k = Math.floor(x0 / 70); k * 70 < x1; k++) {
    const x = k * 70 + hash(k) * 50, y = groundY(x) + 40 + hash(k + 9) * 160, r = 10 + hash(k + 3) * 22
    ctx.fillStyle = hash(k + 5) > 0.5 ? 'rgba(90,45,15,.35)' : 'rgba(200,120,60,.25)'
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r, hash(k) * 3, 0, 7); ctx.fill()
  }
  ctx.restore()
  // grama: contorno escuro + faixa limão + brilho
  const edge = () => { ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx[x === x0 ? 'moveTo' : 'lineTo'](x, groundY(x)) }
  ctx.lineJoin = ctx.lineCap = 'round'
  edge(); ctx.strokeStyle = '#2f7d0e'; ctx.lineWidth = 22; ctx.stroke()
  edge(); ctx.strokeStyle = '#7ed321'; ctx.lineWidth = 15; ctx.stroke()
  ctx.save(); ctx.translate(0, -4); edge(); ctx.strokeStyle = '#b8f25a'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore()
  // tufos de grama
  for (let k = Math.floor(x0 / 110); k * 110 < x1; k++) { const x = k * 110 + hash(k + 1) * 60; if (hash(k + 7) > 0.45) tuft(ctx, x, groundY(x) - 8, 0.7 + hash(k) * 0.6) }
  // placas de distância e bandeiras de desconto
  for (let m = Math.ceil(((x0 - START_X) / METER) / 50) * 50; m * METER + START_X < x1; m += 50) {
    if (m <= 0) continue
    const x = m * METER + START_X, y = groundY(x) - 6, t = TIERS.find(t => t.m === m)
    t ? flag(ctx, x, y, t) : sign(ctx, x, y, m)
  }
  // galões
  for (const c of s.cans) if (!c.got && c.x > x0 && c.x < x1) can(ctx, c.x, groundY(c.x) - 30 + Math.sin(s.t / 10 + c.x) * 4, s.t)
  // partículas (terra)
  for (const p of s.particles) {
    ctx.fillStyle = p.solid ? p.c : `rgba(150,80,30,${Math.min(1, p.l / 25)})`
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.solid ? 3.5 : 4, p.solid ? 3.5 : 3.2, p.x, 0, 7); ctx.fill()
  }
  truck(ctx, s)
  ctx.restore()
}
function clouds(ctx, W, H, off) {
  ctx.fillStyle = 'rgba(255,255,255,.95)'
  for (let i = 0; i < 6; i++) {
    const span = W + 400, x = ((i * 337 - off) % span + span) % span - 200, y = H * (0.1 + hash(i) * 0.25), r = 22 + hash(i + 2) * 18
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x + r * 1.1, y - r * 0.5, r * 1.2, 0, 7); ctx.arc(x + r * 2.3, y, r * 0.95, 0, 7); ctx.rect(x, y - 2, r * 2.3, r * 0.9); ctx.fill()
  }
}
function bgHills(ctx, W, H, off, base, amp, f, col, top) {
  ctx.beginPath(); ctx.moveTo(0, H)
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, H * base - amp * (Math.sin((x + off) * f) * 0.65 + Math.sin((x + off) * f * 2.1 + 1) * 0.35))
  ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = top; ctx.lineWidth = 3; ctx.stroke()
}
function tuft(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#6fcf1e'; ctx.strokeStyle = '#2f7d0e'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(-12, 6); ctx.quadraticCurveTo(-10, -6, -14, -12); ctx.quadraticCurveTo(-4, -4, -3, 2); ctx.quadraticCurveTo(-2, -12, 0, -16); ctx.quadraticCurveTo(3, -6, 4, 2); ctx.quadraticCurveTo(6, -8, 14, -11); ctx.quadraticCurveTo(10, -2, 12, 6); ctx.closePath(); ctx.fill(); ctx.stroke()
  ctx.restore()
}
function sign(ctx, x, y, m) {
  ctx.save(); ctx.translate(x, y)
  ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5
  ctx.fillRect(-3, -40, 6, 40); ctx.strokeRect(-3, -40, 6, 40)
  rr(ctx, -24, -58, 48, 22, 5); ctx.fillStyle = '#c58a4a'; ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#fff'; ctx.font = '900 12px Inter,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m + ' m', 0, -42)
  ctx.restore()
}
function flag(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUT; ctx.lineWidth = 3
  ctx.fillStyle = '#eef2f3'; rr(ctx, -3, -112, 6, 112, 2); ctx.fill(); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(3, -110); ctx.quadraticCurveTo(48, -118, 92, -104); ctx.lineTo(92, -72); ctx.quadraticCurveTo(48, -84, 3, -76); ctx.closePath()
  ctx.fillStyle = t.p >= 10 ? '#ffc21a' : '#14b85a'; ctx.fill(); ctx.stroke()
  ctx.fillStyle = t.p >= 10 ? '#3a2600' : '#fff'; ctx.font = '900 17px Inter,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${t.p}% OFF`, 48, -87)
  ctx.fillStyle = OUT; ctx.font = '800 11px Inter,system-ui,sans-serif'; ctx.fillText(`${t.m} m`, 0, 18)
  ctx.restore()
}
function can(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t / 14) * 0.08)
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.5
  ctx.fillStyle = '#e8262b'; rr(ctx, -13, -16, 26, 32, 5); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#ff6a5f'; rr(ctx, -9, -12, 6, 22, 3); ctx.fill()
  ctx.fillStyle = '#ffcc00'; rr(ctx, 2, -22, 9, 7, 2); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#a3141a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(8, 10); ctx.moveTo(8, -6); ctx.lineTo(-6, 10); ctx.stroke()
  ctx.restore()
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }
function wheel(ctx, p, a) {
  const R = WR + 3
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a)
  ctx.fillStyle = '#232323'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.stroke()
  // cravos
  ctx.fillStyle = '#d9d9d9'
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(ctx, R - 5, -2.6, 5, 5.2, 1.2); ctx.fill(); ctx.restore() }
  // aro
  ctx.fillStyle = '#9aa1a3'; ctx.beginPath(); ctx.arc(0, 0, R * 0.52, 0, 7); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#e6e9ea'; ctx.beginPath(); ctx.arc(0, 0, R * 0.38, 0, 7); ctx.fill()
  ctx.fillStyle = '#4a4f51'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.2566) * 4.2, Math.sin(i * 1.2566) * 4.2, 1.3, 0, 7); ctx.fill() }
  ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 7); ctx.fill()
  ctx.restore()
}
function spring(ctx, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), n = 6
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(dy, dx))
  ctx.strokeStyle = OUT; ctx.lineWidth = 5.5; zig(); ctx.strokeStyle = '#e0312b'; ctx.lineWidth = 3; zig()
  ctx.restore()
  function zig() { ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= n; i++) ctx.lineTo(L * i / (n + 1), i % 2 ? 5 : -5); ctx.lineTo(L, 0); ctx.stroke() }
}
function truck(ctx, s) {
  const { R, F, W0, W1 } = s.pts
  const a = Math.atan2(F.y - R.y, F.x - R.x), cx = (R.x + F.x) / 2, cy = (R.y + F.y) / 2
  // molas (atrás das rodas)
  const toW = (lx, ly) => [cx + lx * Math.cos(a) - ly * Math.sin(a), cy + lx * Math.sin(a) + ly * Math.cos(a)]
  const [r0x, r0y] = toW(-30, 0), [r1x, r1y] = toW(34, 0)
  spring(ctx, r0x, r0y, W0.x, W0.y); spring(ctx, r1x, r1y, W1.x, W1.y)
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a)
  ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 3
  // chassi
  ctx.fillStyle = '#3a3f41'; rr(ctx, -50, -8, 102, 13, 5); ctx.fill(); ctx.stroke()
  // para-choques
  ctx.fillStyle = '#b7bec1'; rr(ctx, 46, -12, 12, 12, 3); ctx.fill(); ctx.stroke(); rr(ctx, -58, -12, 10, 12, 3); ctx.fill(); ctx.stroke()
  // carroceria (caçamba + capô)
  ctx.fillStyle = '#22b33a'
  ctx.beginPath(); ctx.moveTo(-54, -6); ctx.lineTo(-54, -30); ctx.lineTo(-8, -30); ctx.lineTo(-8, -48); ctx.quadraticCurveTo(-8, -54, -2, -54); ctx.lineTo(18, -54); ctx.lineTo(32, -32); ctx.lineTo(52, -29); ctx.quadraticCurveTo(57, -28, 56, -22); ctx.lineTo(55, -6); ctx.closePath(); ctx.fill(); ctx.stroke()
  // brilho
  ctx.fillStyle = '#5fe06b'; ctx.beginPath(); ctx.moveTo(-50, -27); ctx.lineTo(-12, -27); ctx.lineTo(-12, -23); ctx.lineTo(-50, -23); ctx.fill()
  ctx.beginPath(); ctx.moveTo(33, -28); ctx.lineTo(50, -26); ctx.lineTo(50, -23); ctx.lineTo(33, -24); ctx.fill()
  // sombra inferior
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-52, -12, 106, 5)
  // caixa de roda
  ctx.fillStyle = '#1a6e27'; ctx.beginPath(); ctx.arc(-30, -4, 19, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(34, -4, 19, Math.PI, 0); ctx.fill()
  // janela
  ctx.fillStyle = '#bdefff'; ctx.beginPath(); ctx.moveTo(-3, -49); ctx.lineTo(15, -49); ctx.lineTo(26, -32); ctx.lineTo(-3, -32); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -46); ctx.lineTo(20, -37); ctx.stroke()
  // piloto (boné DLS)
  ctx.strokeStyle = OUT; ctx.lineWidth = 2
  ctx.fillStyle = '#f2c28f'; ctx.beginPath(); ctx.arc(6, -38, 5.5, 0, 7); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#0b5d2b'; ctx.beginPath(); ctx.arc(6, -40, 5.8, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillRect(6, -41, 9, 2.5)
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(9, -38, 0.9, 0, 7); ctx.fill()
  ctx.fillStyle = '#e53935'; ctx.fillRect(1, -33, 11, 1.5)
  // porta + maçaneta
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-3, -30); ctx.lineTo(-3, -9); ctx.lineTo(28, -9); ctx.stroke()
  ctx.fillStyle = '#1d1d1b'; rr(ctx, 4, -26, 7, 2.5, 1); ctx.fill()
  // marca
  ctx.fillStyle = '#fff'; ctx.font = 'italic 900 11px Inter,system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillText('DLS', -46, -13)
  // farol e lanterna
  ctx.strokeStyle = OUT; ctx.lineWidth = 2
  ctx.fillStyle = '#ffe36a'; rr(ctx, 49, -26, 7, 7, 2); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#ff3b30'; rr(ctx, -57, -28, 5, 9, 2); ctx.fill(); ctx.stroke()
  // escapamento
  ctx.fillStyle = '#555'; ctx.fillRect(-12, -62, 4, 12); ctx.strokeRect(-12, -62, 4, 12)
  ctx.restore()
  wheel(ctx, W0, s.wa[0]); wheel(ctx, W1, s.wa[1])
}
