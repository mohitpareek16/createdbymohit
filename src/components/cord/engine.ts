// The cord: one thick green line that starts as a knot and opens into a straight line.
// Its shape is stored as turning angles along its length, so scaling the angles down unwinds it
// the way a real cord opens, without ever changing its length.
type Turn = [centre: number, width: number, turns: number]

// The turns in each knot add up to zero, so both ends always leave level.
export const KNOTS: Record<string, Turn[]> = {
  pretzel: [[0.30, 0.16, 1.5], [0.45, 0.16, -2], [0.58, 0.14, 1.5], [0.70, 0.13, -1]],
  coil: [[0.28, 0.15, 1.2], [0.40, 0.13, 0.9], [0.54, 0.17, -2.1], [0.68, 0.14, 1], [0.76, 0.12, -1]],
  bow: [[0.32, 0.20, 2.2], [0.50, 0.18, -1.7], [0.62, 0.12, 0.8], [0.72, 0.14, -1.3]],
  snarl: [[0.30, 0.14, -1.4], [0.43, 0.15, 1.9], [0.56, 0.15, -1.6], [0.70, 0.16, 1.1]],
  loop: [[0.42, 0.22, 1], [0.60, 0.22, -1]],
  curl: [[0.50, 0.30, 1], [0.66, 0.16, -1]],
}

const TAU = Math.PI * 2
const smooth = (x: number) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x) }

export interface CordOptions {
  knot: string
  t: number            // 0 = tangled, 1 = straight
  thick: number        // width of the cord in px
  length?: number      // cord length as a multiple of the canvas width
  flip?: boolean       // mirror left to right
  caps?: boolean       // finish the cut ends at the canvas edges
  sway?: number        // small time-based movement, in radians
  steps?: number
  fill?: string
  edge?: string
  stitch?: string
}

export function drawCord(ctx: CanvasRenderingContext2D, W: number, H: number, o: CordOptions) {
  const M = o.steps ?? 640, E = Math.ceil(M * 0.4), N = M + E * 2, knot = KNOTS[o.knot], open = 1 - o.t, L = W * (o.length ?? 3.6), T = o.thick
  const xs = new Float32Array(N + 1), ys = new Float32Array(N + 1)
  let x = 0, y = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let n = 0; n <= M; n++) {
    const s = n / M, i = n + E
    let a = 0
    for (const [c, w, n] of knot) a += TAU * n * smooth((s - c) / w + 0.5)
    a = a * open + Math.sin(s * 11 + 1 + (o.sway ?? 0)) * 0.22 * open
    x += Math.cos(a) * L / M; y += Math.sin(a) * L / M
    xs[i] = x; ys[i] = y
    if (s > 0.2 && s < 0.84) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  }
  // keep the knot centred and inside the canvas at every moment
  const k = Math.min(1, (H - T - 14) / Math.max(1, y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
  for (let i = E; i <= N - E; i++) {
    const px = W / 2 + (xs[i] - cx) * k
    xs[i] = o.flip ? W - px : px
    ys[i] = H / 2 + (ys[i] - cy) * k
  }
  // run both ends out past the edges, in the direction they were already going
  const reach = (from: number, back: number, step: number) => {
    const dx = xs[from] - xs[back], dy = ys[from] - ys[back], near = Math.hypot(dx, dy) || 1, d = near / Math.max(near, W / E)
    for (let n = 1; n <= E; n++) { xs[from + step * n] = xs[from] + dx / d * n; ys[from + step * n] = ys[from] + dy / d * n }
  }
  reach(E, E + 1, -1); reach(N - E, N - E - 1, 1)

  ctx.clearRect(0, 0, W, H)
  ctx.lineJoin = 'round'
  const seg = (a: number, b: number, w: number, col: string) => {
    a = Math.max(0, a); b = Math.min(N, b)
    if (b <= a) return
    if ((xs[a] < -w && xs[b] < -w) || (xs[a] > W + w && xs[b] > W + w)) return // off screen
    ctx.beginPath(); ctx.moveTo(xs[a], ys[a])
    for (let j = a + 1; j <= b; j++) ctx.lineTo(xs[j], ys[j])
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke()
  }
  const edge = o.edge ?? '#191F12', fill = o.fill ?? '#A5FF82', stitch = o.stitch ?? '#2F6A15', line = Math.max(2.5, T * 0.09)
  let run = 0
  for (let i = 0; i < N; i += 3) {
    seg(i - 1, i + 4, T + line * 2, edge)
    seg(i - 6, i + 4, T, fill)
    const n = Math.min(N, i + 3)
    run += Math.hypot(xs[n] - xs[i], ys[n] - ys[i])
    if (run > T * 0.62 && i > 6) {
      run = 0
      const j = i - 5, a = Math.atan2(ys[j + 1] - ys[j - 1], xs[j + 1] - xs[j - 1])
      ctx.save(); ctx.translate(xs[j], ys[j]); ctx.rotate(a)
      ctx.beginPath(); ctx.moveTo(-T * 0.28, T * 0.42); ctx.bezierCurveTo(-T * 0.1, T * 0.1, T * 0.1, -T * 0.1, T * 0.28, -T * 0.42)
      ctx.lineWidth = Math.max(1.5, T * 0.055); ctx.lineCap = 'round'; ctx.strokeStyle = stitch; ctx.stroke(); ctx.lineCap = 'butt'
      ctx.restore()
    }
  }
  if (o.caps) {
    ctx.fillStyle = edge
    for (const [end, x] of [[o.flip ? N : 0, 0], [o.flip ? 0 : N, W - line]] as const) {
      const q = end ? -1 : 1
      let j = end + q
      while (j > 0 && j < N && (xs[j] < 0 || xs[j] > W)) j += q
      ctx.fillRect(x, ys[j] - T / 2 - line, line, T + line * 2)
    }
  }
}

/** Sizes a canvas to its box at the screen's real sharpness and returns the drawing context. */
export function fit(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
  const ctx = canvas.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { ctx, w, h }
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
