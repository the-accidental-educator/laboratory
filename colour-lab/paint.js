// Real wet paint: every small square of the paper remembers how much of each paint it holds.
// The brush lays paint down in hairs until it runs dry. Where the paper is wet, paint is swapped with the brush, so colours mix only where you stir. Nothing is lost: what leaves the paper is on the brush.
const WET = (() => {
  const S = 1.5, W = PAPER.w / S, H = PAPER.h / S, N = TUBES.length, LOG = TUBES.map(n => PAINT[n].map(Math.log)), BRUSH = { thin: [4, 4], round: [11, 11], flat: [20, 7] }, FULL = 120, HAIR = Float32Array.from({ length: 64 }, () => .3 + .7 * Math.random());
  let cells = new Float32Array(W * H * N), tot = new Float32Array(W * H), load = new Float32Array(N), pages = [null], now = 0, dir = null;
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), img = cx.createImageData(W, H), all = a => a.reduce((p, q) => p + q, 0); cv.width = W; cv.height = H; cv.id = 'wet';
  const colour = (a, o = 0) => { let t = 0, r = 0, g = 0, b = 0; for (let n = 0; n < N; n++) { const q = a[o + n]; if (!q) continue; t += q; r += q * LOG[n][0]; g += q * LOG[n][1]; b += q * LOG[n][2]; } return t > 1e-4 ? [Math.exp(r / t), Math.exp(g / t), Math.exp(b / t)] : null; };
  function show(x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1) { // light from the top left makes thick paint look wet
    x0 = Math.max(1, x0 | 0); y0 = Math.max(1, y0 | 0); x1 = Math.min(W - 2, Math.ceil(x1)); y1 = Math.min(H - 2, Math.ceil(y1)); if (x1 < x0 || y1 < y0) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * W + x, t = tot[k], o = k * 4; if (t < .03) { img.data[o + 3] = 0; continue; }
      const c = colour(cells, k * N), rise = Math.max(-.26, Math.min(.26, (tot[k - W - 1] - tot[k + W + 1]) * .6)); for (let i = 0; i < 3; i++) img.data[o + i] = 255 * (rise < 0 ? c[i] + (1 - c[i]) * -rise : c[i] * (1 - rise * 1.5)); img.data[o + 3] = 255 * Math.min(1, (t - .03) * 11); }
    cx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); }
  const cell = (x, y) => [(x - PAPER.x) / S, (y - PAPER.y) / S];
  function squeeze(n, X, Y) { let [px, py] = cell(X, Y); px = Math.max(62, Math.min(W - 62, px)); py = Math.max(62, Math.min(H - 62, py)); const i = TUBES.indexOf(n), q = Math.random() * 6;
    for (let y = -62; y <= 62; y++) for (let x = -62; x <= 62; x++) { const u = (px + x) | 0, v = (py + y) | 0; if (u < 1 || v < 1 || u > W - 2 || v > H - 2) continue; const a = Math.atan2(y, x), r = 50 + 4 * Math.sin(3 * a + q) + 3 * Math.sin(5 * a - q), d = Math.hypot(x, y) / r; if (d >= 1) continue; const m = Math.min(1, (1 - d * d) * 2.2) * (1 + .16 * Math.sin(d * 13 + a)); cells[(v * W + u) * N + i] += m; tot[v * W + u] += m; }
    show(px - 64, py - 64, px + 64, py + 64); }
  function stroke(X0, Y0, X1, Y1, kind = 'round') { const [A, B] = BRUSH[kind], M = Math.max(A, B), room = A * FULL, [ax, ay] = cell(X0, Y0), [bx, by] = cell(X1, Y1), len = Math.hypot(bx - ax, by - ay), steps = Math.max(1, Math.ceil(len / 2)), took = new Float32Array(N);
    if (len > .5) { const d = [(bx - ax) / len, (by - ay) / len]; dir = dir ? dir.map((v, i) => v * .6 + d[i] * .4) : d; const l = Math.hypot(...dir) || 1; dir = dir.map(v => v / l); } const [dx, dy] = dir || [.7, -.7];
    for (let s = 1; s <= steps; s++) { const x = ax + (bx - ax) * s / steps, y = ay + (by - ay) * s / steps, L = all(load); took.fill(0);
      for (let v = -M; v <= M; v++) for (let u = -M; u <= M; u++) { const px = (x + u) | 0, py = (y + v) | 0; if (px < 1 || py < 1 || px > W - 2 || py > H - 2) continue; const a = u * -dy + v * dx, b = u * dx + v * dy, q = (a / A) ** 2 + (b / B) ** 2; if (q >= 1) continue;
        const hair = Math.max(0, HAIR[(a * 1.3 + 32) | 0] - Math.max(0, .75 - L) * 1.1), w = Math.min(1, (1 - q) * 3), k = py * W + px, o = k * N, c = tot[k]; // a dry brush has fewer wet hairs, so the paper shows between them
        const lay = w * hair * .3 * L * Math.max(0, 1 - c / .55), swap = w * .3 * Math.min(L, c), pick = L < .55 && c > .1 ? w * .22 * (.55 - L) * c : 0; if (!lay && !swap && !pick) continue;
        for (let n = 0; n < N; n++) { const g = (L ? (lay + swap) * load[n] / L : 0) - (c ? (swap + pick) * cells[o + n] / c : 0); if (g) { cells[o + n] = Math.max(0, cells[o + n] + g); took[n] += g; } } tot[k] += lay - pick; }
      for (let n = 0; n < N; n++) load[n] = Math.max(0, load[n] - took[n] / room); }
    show(Math.min(ax, bx) - M - 2, Math.min(ay, by) - M - 2, Math.max(ax, bx) + M + 2, Math.max(ay, by) + M + 2); }
  function dip(n) { load.forEach((v, i) => load[i] = v * .2); const t = all(load); load[TUBES.indexOf(n)] += 1 - t; } // a dirty brush stays a little dirty, as in real life
  function brush() { const t = all(load), c = colour(load); return t < .012 ? { names: [], c: null, share: {} } : { c, names: TUBES.filter((_, i) => load[i] / t > .12), share: Object.fromEntries(TUBES.map((n, i) => [n, load[i] / t])) }; }
  const keep = () => { pages[now] = Uint8Array.from(cells, v => Math.min(255, v * 110)); }, empty = () => { cells.fill(0); tot.fill(0); img.data.fill(0); cx.clearRect(0, 0, W, H); }; // old papers are kept small
  function open(i) { if (!pages[i] && i < pages.length) return; keep(); now = i; empty(); const p = pages[i]; if (p) { for (let k = 0; k < p.length; k++) if (p[k]) { cells[k] = p[k] / 110; tot[k / N | 0] += cells[k]; } show(); } }
  return { cv, squeeze, stroke, brush, dip, lift: () => { dir = null; }, wash: () => load.fill(0), turn: d => { if (now + d >= 0 && now + d < pages.length) open(now + d); }, fresh: more => { if (pages.length > 11 && !more) return false; keep(); pages.push(null); now = pages.length - 1; empty(); return true; }, clear: () => { pages = [null]; now = 0; empty(); }, get paper() { return { paper: now + 1, papers: pages.length }; }, total: kind => all(cells) + all(load) * BRUSH[kind][0] * FULL };
})();
