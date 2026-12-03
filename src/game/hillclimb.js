// DLS Hill Climb — motor do jogo (canvas 2D, física Verlet). Sem dependências.
export const METER = 25 // px por metro
export const TIERS = [{ m: 200, p: 3 }, { m: 500, p: 5 }, { m: 1000, p: 8 }, { m: 2000, p: 10 }]
export const tierFor = m => TIERS.filter(t => m >= t.m).pop() || null

const START_X = 120
// terreno: plano no começo e cada vez mais acidentado
export function groundY(x) {
  const k = Math.min(1, Math.max(0, (x - 260) / 900))
  const d = 1 + Math.max(0, x) / 26000
  return 420 - k * (95 * Math.sin(x / 540) * d + 48 * Math.sin(x / 215 + 2) * d + 16 * Math.sin(x / 88 + 1) * Math.min(2.2, d))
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
  for (let m = 150; m < 6000; m += m < 1000 ? 230 : 290) s.cans.push({ x: m * METER + START_X, got: false })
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
  s.fuel = Math.max(0, s.fuel - (s.gas && s.fuel > 0 ? 0.105 : 0.025))
  for (const can of s.cans) if (!can.got && Math.abs(can.x - c.x) < 34 && Math.abs(groundY(can.x) - 22 - c.y) < 60) { can.got = true; s.fuel = 100; burst(s, can.x, groundY(can.x) - 24, '#ffc53d') }
  // poeira
  if (s.gas && s.fuel > 0 && (s.touching[0] || s.touching[1]) && s.t % 3 === 0) { const w = s.pts.W0; s.particles.push({ x: w.x - 10, y: w.y + 10, vx: -Math.random() * 1.5, vy: -Math.random() * 1.2, l: 30, c: 'rgba(160,120,80,' }) }
  s.particles = s.particles.filter(p => (p.x += p.vx, p.y += p.vy, p.vy += 0.03, --p.l > 0))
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

// ===== desenho =====
export function draw(ctx, s, W, H) {
  const z = Math.max(0.6, Math.min(1.35, H / 520, W / 640))
  s.lead = W * 0.2 / z
  const sh = s.shake > 0.5 ? (Math.random() - 0.5) * s.shake : 0
  const ox = W * 0.5 - s.camX * z + sh, oy = H * 0.55 - s.camY * z
  // céu
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0e3b2a'); sky.addColorStop(0.55, '#4fae7c'); sky.addColorStop(1, '#f4d58d')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(255,236,170,.9)'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.22, 38 * z, 0, 7); ctx.fill()
  // montanhas (parallax)
  hills(ctx, W, H, s.camX * 0.15, 0.62, 70, 0.004, 'rgba(10,50,32,.55)')
  hills(ctx, W, H, s.camX * 0.35, 0.72, 50, 0.007, 'rgba(8,40,26,.75)')
  ctx.save(); ctx.translate(ox, oy); ctx.scale(z, z)
  const x0 = (s.camX - W * 0.5 / z) - 40, x1 = x0 + W / z + 80
  // chão
  ctx.beginPath(); ctx.moveTo(x0, 3000)
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, groundY(x))
  ctx.lineTo(x1, 3000); ctx.closePath()
  const dirt = ctx.createLinearGradient(0, s.camY - 100, 0, s.camY + 500); dirt.addColorStop(0, '#7a5232'); dirt.addColorStop(1, '#3b2616')
  ctx.fillStyle = dirt; ctx.fill()
  ctx.beginPath(); for (let x = x0; x <= x1; x += 8) ctx[x === x0 ? 'moveTo' : 'lineTo'](x, groundY(x))
  ctx.strokeStyle = '#2fbf62'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#1f8f47'; ctx.lineWidth = 3; ctx.stroke()
  // marcos de distância e bandeiras de desconto
  ctx.font = '800 13px Inter,system-ui,sans-serif'; ctx.textAlign = 'center'
  for (let m = Math.ceil(((x0 - START_X) / METER) / 50) * 50; m * METER + START_X < x1; m += 50) {
    if (m <= 0) continue
    const x = m * METER + START_X, y = groundY(x), t = TIERS.find(t => t.m === m)
    if (t) {
      ctx.fillStyle = '#e9eef0'; ctx.fillRect(x - 2, y - 92, 4, 92)
      ctx.fillStyle = '#00a859'; ctx.beginPath(); ctx.moveTo(x + 2, y - 92); ctx.lineTo(x + 78, y - 80); ctx.lineTo(x + 2, y - 64); ctx.fill()
      ctx.fillStyle = '#fff'; ctx.fillText(`${t.p}% OFF`, x + 34, y - 74)
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(`${m} m`, x, y + 26)
    } else { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - 1, y - 18, 2, 18); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '700 11px Inter,system-ui,sans-serif'; ctx.fillText(m + ' m', x, y - 24); ctx.font = '800 13px Inter,system-ui,sans-serif' }
  }
  // galões
  for (const c of s.cans) if (!c.got && c.x > x0 && c.x < x1) { const y = groundY(c.x) - 24 + Math.sin(s.t / 12 + c.x) * 3; can(ctx, c.x, y) }
  // partículas
  for (const p of s.particles) { ctx.fillStyle = p.solid ? p.c : p.c + (p.l / 60) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.solid ? 3 : 5, 0, 7); ctx.fill() }
  truck(ctx, s)
  ctx.restore()
}
function hills(ctx, W, H, off, base, amp, f, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H)
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, H * base - amp * (Math.sin((x + off) * f) * 0.6 + Math.sin((x + off) * f * 2.3 + 1) * 0.4))
  ctx.lineTo(W, H); ctx.fill()
}
function can(ctx, x, y) {
  ctx.save(); ctx.translate(x, y)
  ctx.fillStyle = '#d7263d'; rr(ctx, -10, -13, 20, 26, 4); ctx.fill()
  ctx.fillStyle = '#ffc53d'; ctx.fillRect(-6, -18, 6, 6)
  ctx.fillStyle = '#fff'; ctx.font = '900 10px Inter,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('F', 0, 4)
  ctx.restore()
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }
function wheel(ctx, p, a) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a)
  ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(0, 0, WR, 0, 7); ctx.fill()
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(0, 0, WR - 1.5, i * 0.628, i * 0.628 + 0.3); ctx.stroke() }
  ctx.fillStyle = '#c9d1d3'; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, 7); ctx.fill()
  ctx.strokeStyle = '#7d8689'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 1.256) * 7, Math.sin(i * 1.256) * 7); ctx.stroke() }
  ctx.restore()
}
function truck(ctx, s) {
  const { R, F, W0, W1 } = s.pts
  // suspensão
  ctx.strokeStyle = '#333'; ctx.lineWidth = 4
  ctx.beginPath(); ctx.moveTo(R.x, R.y); ctx.lineTo(W0.x, W0.y); ctx.moveTo(F.x, F.y); ctx.lineTo(W1.x, W1.y); ctx.stroke()
  const a = Math.atan2(F.y - R.y, F.x - R.x), cx = (R.x + F.x) / 2, cy = (R.y + F.y) / 2
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a)
  // sombra/estrutura
  ctx.fillStyle = '#0b1a12'; rr(ctx, -46, -6, 94, 12, 4); ctx.fill()
  // caçamba
  ctx.fillStyle = '#00a859'; rr(ctx, -48, -24, 44, 20, 3); ctx.fill()
  ctx.fillStyle = '#008a49'; ctx.fillRect(-48, -24, 44, 4)
  // cabine
  ctx.fillStyle = '#00a859'; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-6, -40); ctx.lineTo(16, -40); ctx.lineTo(30, -22); ctx.lineTo(50, -18); ctx.lineTo(50, -4); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.moveTo(-1, -36); ctx.lineTo(14, -36); ctx.lineTo(25, -23); ctx.lineTo(-1, -23); ctx.closePath(); ctx.fill()
  // piloto
  ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(6, -30, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#0b1a12'; ctx.fillRect(1, -36, 10, 3)
  // faixa + marca
  ctx.fillStyle = '#fff'; ctx.font = '900 italic 9px Inter,system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillText('DLS', -42, -10)
  ctx.fillStyle = '#ffc53d'; ctx.fillRect(46, -16, 4, 5) // farol
  ctx.fillStyle = '#d7263d'; ctx.fillRect(-48, -20, 3, 5) // lanterna
  ctx.restore()
  wheel(ctx, W0, s.wa[0]); wheel(ctx, W1, s.wa[1])
}
