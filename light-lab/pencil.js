// The pencil in the glass of water (3A). The same rules draw the still picture (layout/make-scenes.mjs) and the pencil that a student can pull out.
// It slides along its own line. Round water works as a lens: a thing at depth s behind the front looks 1.33 / (1.33 - 0.33 s / R) times farther from the middle (one curved surface, small angles). So the pencil breaks at the surface
const PENCIL = (() => {
  const cx = 316, top = 292, bot = 668, wl = 366, Rt = 112, Rb = 92, A = [cx + 87, 196], Z = [cx - 30, 640], W = 12.5, OUT = Z[1] - top + 6, f = v => +v.toFixed(1);
  const X = y => A[0] + (Z[0] - A[0]) * (y - A[1]) / (Z[1] - A[1]), LENS = y => 1.33 / (1.33 - .33 * (1 + .83 - 1.33 * (y - top) / (Z[1] - top))), P = (p, c, o = 1) => `<path d="M${p.map(q => q.map(f).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
  const long = Math.hypot(Z[0] - A[0], Z[1] - A[1]), lean = Math.atan2(Z[1] - A[1], Z[0] - A[0]) * 180 / Math.PI;
  // up: how far it is pulled up. A part of it from y0 to y1, seen through k (air: 1, water: the lens)
  const q = (y, s, k) => [cx + (X(y) - cx + s * W) * k(y), y], strip = (y0, y1, k, a, b, c, o) => { const ys = Array.from({ length: 13 }, (_, i) => y0 + (y1 - y0) * i / 12); return P([...ys.map(y => q(y, a, k)), ...ys.reverse().map(y => q(y, b, k))], c, o) };
  // the burner's style: light from the left, hard tones side by side. From, to (-1 left edge, 1 right edge), colour
  const PAINT = [[-1, -.82, '#D98A12'], [-.82, -.34, '#FFD24A'], [-.34, .36, '#F7AE1B'], [.36, .84, '#D07F0E'], [.84, 1, '#9C5A08'], [-.7, -.54, '#FFF2B8']], METAL = [[-1, -.8, '#8FA3B0'], [-.8, -.35, '#F4F9FB'], [-.35, .15, '#C3D0D8'], [.15, .6, '#8497A4'], [.6, 1, '#566B7A']], RUBBER = [[-1, -.72, '#D9604F'], [-.72, -.2, '#F9A493'], [-.2, .4, '#EC7A68'], [.4, 1, '#BE4B3D']], WOOD = ['#FFE6BC', '#EBC38B', '#C9955A'], LEAD = ['#77848F', '#39444E', '#1B232B'];
  const look = (up, y0, y1, k) => { const a = A[1] - up, z = Z[1] - up, t = z - 52, m = z - 15; let s = '';
    const band = (u, v, T) => { const b0 = Math.max(y0, a + u), b1 = Math.min(y1, a + v); if (b1 > b0) for (const [l, r, c] of T) s += strip(b0, b1, k, l, r, c) };
    const cone = (u, v, w0, w1, T) => { const b0 = Math.max(y0, u), b1 = Math.min(y1, v), w = y => w0 + (w1 - w0) * (y - u) / (v - u); if (b1 > b0) [[-1, -.3], [-.3, .4], [.4, 1]].forEach(([l, r], i) => s += P([q(b0, l * w(b0), k), q(b1, l * w(b1), k), q(b1, r * w(b1), k), q(b0, r * w(b0), k)], T[i])) };
    const tongue = (l, r, c) => { const p = []; for (let i = 0; i <= 8; i++) { const e = l + (r - l) * i / 8, y = t + 9 * Math.sin(Math.PI * i / 8); p.push([e * (1 - (y - t) / 37 * .7), y]) } if (t >= y0 && t + 9 <= y1) s += P(p.map(([e, y]) => q(y, e, k)), c) }; // the sharpener leaves a curved edge on every side
    cone(t, m, 1, .3, WOOD); cone(m, z, .3, .03, LEAD); band(37, t - a, PAINT); tongue(-1, -.34, '#FFD24A'); tongue(-.34, .36, '#F7AE1B'); tongue(.36, 1, '#D07F0E');
    band(16, 37, METAL); for (const u of [20, 30]) { band(u, u + 1.6, [[-1, 1, '#4B5F6E']]); band(u + 1.6, u + 3, [[-1, .3, '#FFFFFF']]) } band(3, 16, RUBBER); band(0, 3, [[-.8, .1, '#FBB7A8'], [.1, .8, '#D9604F']]); return s };
  const one = () => 1, inside = up => (Z[1] - up > wl ? look(up, wl, 999, LENS) : '') + look(up, -999, wl + 1, one) + (Z[1] - up > wl ? `<path d="M${f(X(wl)) - 20} ${wl + 2}A20 5 0 0 0 ${f(X(wl)) + 20} ${wl + 2}" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>` : '');
  return { cx, top, bot, wl, Rt, Rb, A, Z, X, OUT, long, lean, inside, free: () => look(0, -999, 999, one) };
})();
// The moving one, on the story page. Drag it, tap it, or press Enter
if (typeof document != "undefined") PENCIL.play = (box, tell) => {
  const { cx, top, Rt, A, Z, X, OUT, lean } = PENCIL, REST = { x: 470, y: 694, a: 176 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let up = 0, at = null, drag = null, moved = false; // at: free in the air, where its tip is and how it leans
  box.innerHTML = `<img class="w" src="scenes/s-refract-back.svg" alt=""><svg class="w" viewBox="0 0 1040 748"><g id="pencil" tabindex="0" role="button"><g></g><path fill="none" stroke="#fff" stroke-opacity="0" stroke-width="64" stroke-linecap="round"/></g><g id="pull" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M344 236L360 168M346 184L360 168L369 187" stroke="#10161C" stroke-width="10" opacity=".55"/><path d="M344 236L360 168M346 184L360 168L369 187" stroke="#FFE27A" stroke-width="5"/></g></svg><img class="w" src="scenes/s-refract-front.svg" alt="">`;
  const svg = box.querySelector('svg'), g = box.querySelector('#pencil'), hit = g.lastChild;
  const say = k => svg.isConnected && tell(k), pull = box.querySelector('#pull'); // the student may be in another topic before the pencil lands
  const draw = () => { svg.style.zIndex = at ? 1 : ''; const t = at ? `translate(${at.x} ${at.y}) rotate(${at.a - lean}) translate(${-Z[0]} ${-Z[1]})` : '';
    g.firstChild.innerHTML = at ? (at.y > 640 && at.a > 150 ? `<ellipse cx="${at.x + 218}" cy="${at.y - 6}" rx="226" ry="8" transform="rotate(-4 ${at.x} ${at.y})" fill="#5E3A14" opacity=".4"/>` : '') + `<g transform="${t}">${PENCIL.free()}</g>` : PENCIL.inside(up);
    hit.setAttribute('d', at ? `M${A}L${Z}` : `M${X(A[1] - up)} ${A[1] - up}L${X(Z[1] - up)} ${Z[1] - up}`); hit.setAttribute('transform', t); g.setAttribute('aria-label', at ? 'Put the pencil in the water' : 'Take the pencil out of the water'); pull.style.display = moved ? 'none' : '' };
  let run = 0; const glide = (go, ms) => new Promise(ok => { const id = ++run, t0 = performance.now(); if (calm) { go(1); draw(); return ok() } requestAnimationFrame(function step(t) { if (id != run) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); go(k * k * (3 - 2 * k)); draw(); k < 1 ? requestAnimationFrame(step) : ok() }) }), mix = (a, b, k) => a + (b - a) * k;
  const to = (q, ms) => { const p = { ...at }; return glide(k => at = { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), a: mix(p.a, q.a, k) }, ms) }, tipUp = u => ({ x: X(Z[1] - u), y: Z[1] - u, a: lean });
  const takeOut = async () => { moved = true; if (!at) { const u = up; await glide(k => up = mix(u, OUT, k), 700 * (1 - u / OUT)); at = tipUp(OUT) } await to(REST, 650); say('out') };
  const putIn = async () => { moved = true; await to(tipUp(OUT), 650); at = null; up = OUT; say('splash'); await glide(k => up = mix(OUT, 0, k), 600); say('in') };
  const point = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y] };
  g.onpointerdown = e => { if (e.button || drag) return; run++; const [x, y] = point(e); g.setPointerCapture(e.pointerId); drag = { x, y, up, was: !!at, tap: true, at: at && { ...at } } };
  g.onpointermove = e => { if (!drag) return; const [x, y] = point(e); if (drag.tap && Math.hypot(x - drag.x, y - drag.y) < 6) return; if (drag.tap) { drag.tap = false; moved = true; if (at) { drag.x = x; drag.y = y; drag.at = { x: x - 20, y: Math.min(y + 150, 700), a: lean } } }
    if (!at) { up = Math.max(0, drag.up - (y - drag.y)); if (up >= OUT) { at = tipUp(OUT); drag.at = { ...at }; drag.x = x; drag.y = y } }
    else { at = { x: drag.at.x + x - drag.x, y: drag.at.y + y - drag.y, a: lean }; if (Math.abs(at.x - cx) < Rt - 14 && at.y > top + 8 && at.y < top + 130) { up = Math.max(0, Z[1] - at.y); at = null; drag.up = up; drag.y = y; say('splash') } } draw() };
  g.onpointerup = g.onpointercancel = () => { if (!drag) return; const d = drag; drag = null; if (d.tap) return at ? putIn() : takeOut(); if (at) return d.was && Math.abs(at.x - cx) < Rt + 20 && at.y < top + 30 ? putIn() : to(REST, 400).then(() => d.was || say('out')); const u = up; glide(k => up = mix(u, 0, k), 300).then(() => d.was && say('in')) };
  g.onkeydown = e => { if (e.key != 'Enter' && e.key != ' ') return; e.preventDefault(); e.stopPropagation(); at ? putIn() : takeOut() };
  draw();
};
