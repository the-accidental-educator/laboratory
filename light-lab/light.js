// The rules of light, no drawing. Angles in degrees, clockwise on the screen from "pointing right". All sizes in stage units.
// Wavelengths and how much each colour bends (crown glass, water): openstax.org/books/college-physics-2e/pages/25-5-dispersion-the-rainbow-and-prisms
const RAYS = (() => {
  const TABLE = [[410, 1.530, 1.342], [470, 1.524, 1.338], [550, 1.519, 1.335], [580, 1.518, 1.333], [610, 1.514, 1.332], [660, 1.512, 1.331]]; // nm, n glass, n water; between them a straight line is drawn
  const HUE = [[400, '#8E4BE8'], [420, '#8F55FF'], [440, '#6464FF'], [470, '#3D8BFF'], [500, '#1FC9C0'], [540, '#2FD65B'], [580, '#FFD21F'], [610, '#FF8A2A'], [650, '#FF3B4E'], [700, '#D91F3C']]; // for the eye, by hand
  const SEVEN = [['Violet', 410], ['Indigo', 440], ['Blue', 470], ['Green', 540], ['Yellow', 580], ['Orange', 610], ['Red', 660]], NAMES = [[430, 'Violet'], [450, 'Indigo'], [485, 'Blue'], [500, 'Blue-green'], [565, 'Green'], [590, 'Yellow'], [625, 'Orange'], [999, 'Red']]; // where one colour ends and the next begins is a choice, not a law
  const WIDER = 3; // white light: its colours are spread 3 times wider than in real glass, and the page says so
  const between = (T, v) => { let k = T.findIndex(r => r[0] >= v); k = Math.max(1, k < 0 ? T.length - 1 : k); return [T[k - 1], T[k], (v - T[k - 1][0]) / (T[k][0] - T[k - 1][0])] };
  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), blend = (a, b, k) => hex(rgb(a).map((v, j) => v + (rgb(b)[j] - v) * k));
  const colour = nm => { const [a, b, k] = between(HUE, nm); return blend(a[1], b[1], k) }, core = c => blend(c, '#ffffff', .86), name = nm => NAMES.find(r => nm < r[0])[1];
  const rad = a => a * Math.PI / 180, deg = a => a * 180 / Math.PI, norm = a => { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a };
  const at = (x, y, a, r) => [x + Math.cos(rad(a)) * r, y + Math.sin(rad(a)) * r], K = .367; // the drawings are 40 units = 1 cm
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const index = (nm, water) => { const [a, b, k] = between(TABLE, nm), c = water ? 2 : 1; return a[c] + (b[c] - a[c]) * k }, n = (nm, water, ofWhite) => { const v = index(nm, water), mid = index(550, water); return ofWhite ? mid + (v - mid) * WIDER : v };

  // outlines in drawing units round each thing's own middle (the point it turns about)
  const arc = Array.from({ length: 41 }, (_, i) => at(0, 0, 90 + i * 4.5, 210));
  const SHAPE = { mirror: box(-150, -34, 300, 68), block: box(-340, -150, 680, 300), half: arc, prism: [[0, -208], [180, 104], [-180, 104]], water: box(-380, -190, 760, 380), screen: box(-9, -230, 18, 460), eye: box(-34, -66, 68, 132), ship: box(-250, -70, 280, 280), panel: box(-150, -164, 150, 328), slit: box(-26, -165, 52, 330),
    laser: box(-222, -120, 480, 240), torch: [[-270, -60], [84, -60], [160, -106], [254, -106], [254, 106], [160, 106], [84, 60], [-270, 60]] };
  const FRONT = { laser: 260, torch: 256, ship: 34 }, GAP = 10; // where the light comes out; half of the slit's opening
  const place = (p, i) => { const c = Math.cos(rad(i.a)) * K, s = Math.sin(rad(i.a)) * K; return p.map(([u, v]) => [i.x + u * c - v * s, i.y + u * s + v * c]) };
  const outline = (i, src) => place(i.k == 'wall' ? box(-i.w / 2 / K, -i.h / 2 / K, i.w / K, i.h / K) : SHAPE[i.k == 'light' ? src : i.k], i);
  const sides = (p, kind, item) => p.map((q, j) => ({ kind, item, p: q, q: p[(j + 1) % p.length] }));
  function surfaces(i, src) {
    const p = outline(i, src);
    if (i.k == 'mirror') return sides(p, 'mirror', i).map((s, j) => j % 2 ? { ...s, kind: 'stop' } : s); // both long sides shine, the ends do not
    if (i.k == 'panel') return sides(p, 'stop', i).map((s, j) => j == 1 ? { ...s, kind: 'panel' } : s); // only its blue front counts
    if (i.k == 'half') { const [a, b] = place([[0, 210], [0, -210]], i); return [{ kind: 'glass', item: i, p: a, q: b }, { kind: 'glass', item: i, c: [i.x, i.y], r: 210 * K, a: i.a + 180 }] } // a true arc: the light meets it at the right angle
    if (i.k == 'slit') return [...sides(place(box(-8, -150, 16, 150 - GAP), i), 'stop', i), ...sides(place(box(-8, GAP, 16, 150 - GAP), i), 'stop', i)];
    return sides(p, { block: 'glass', prism: 'glass', water: 'water', screen: 'screen' }[i.k] || 'stop', i);
  }
  // straight lines, the mirror rule and the bending rule, until the light meets something it cannot pass
  function trace(x, y, a, things, bend) { // bend(water) gives n
    const pts = [[x, y]], hits = []; let d = [Math.cos(rad(a)), Math.sin(rad(a))], inside = null, end = null;
    for (let k = 0; k < 30; k++) {
      let best = null;
      for (const t of things) {
        if (t.c) { // half a circle
          const u = [t.c[0] - x, t.c[1] - y], b = u[0] * d[0] + u[1] * d[1], q = b * b - u[0] ** 2 - u[1] ** 2 + t.r ** 2; if (q < 0) continue;
          for (const s of [b - Math.sqrt(q), b + Math.sqrt(q)]) { if (s < 1e-6 || best && s >= best.s) continue; const m = [x + d[0] * s - t.c[0], y + d[1] * s - t.c[1]]; if (Math.abs(norm(deg(Math.atan2(m[1], m[0])) - t.a)) <= 90) best = { s, t, n: [m[0] / t.r, m[1] / t.r] } }
        } else {
          const e = [t.q[0] - t.p[0], t.q[1] - t.p[1]], c = d[0] * e[1] - d[1] * e[0]; if (Math.abs(c) < 1e-9) continue;
          const s = ((t.p[0] - x) * e[1] - (t.p[1] - y) * e[0]) / c, u = ((t.p[0] - x) * d[1] - (t.p[1] - y) * d[0]) / c;
          if (s > 1e-6 && u >= 0 && u <= 1 && (!best || s < best.s)) { const l = Math.hypot(...e); best = { s, t, n: [e[1] / l, -e[0] / l] } }
        }
      }
      if (!best) break;
      x += d[0] * best.s; y += d[1] * best.s; pts.push([x, y]); end = best.t;
      if (!['mirror', 'glass', 'water'].includes(end.kind)) break;
      let v = best.n, c = -(v[0] * d[0] + v[1] * d[1]); if (c < 0) { v = [-v[0], -v[1]]; c = -c }
      const was = d, back = () => [d[0] + 2 * c * v[0], d[1] + 2 * c * v[1]]; let kind = 'mirror';
      if (end.kind == 'mirror') d = back();
      else { const N = bend(end.kind == 'water'), r = inside ? N : 1 / N, s2 = r * r * (1 - c * c);
        if (s2 > 1) { kind = 'inside'; d = back() } else { kind = inside ? 'out' : 'in'; const m = r * c - Math.sqrt(1 - s2); d = [r * d[0] + m * v[0], r * d[1] + m * v[1]]; inside = !inside } }
      hits.push({ x, y, kind, on: end.kind, item: end.item, n: deg(Math.atan2(v[1], v[0])), came: deg(Math.atan2(-was[1], -was[0])), went: deg(Math.atan2(d[1], d[0])), i: deg(Math.acos(Math.min(1, c))), o: deg(Math.acos(Math.min(1, Math.abs(d[0] * v[0] + d[1] * v[1])))), surface: end });
    }
    return { pts, hits, end };
  }
  const front = (i, src) => at(i.x, i.y, i.a, FRONT[src] * K + .5);
  // a torch: many rays side by side, spreading. Where two neighbours part, the exact edge is searched for, so shadows are sharp
  const HALF = 76 * K, SPREAD = 7;
  function wide(i, things, bend) {
    const [x, y] = front(i, 'torch'), ray = u => { const r = trace(...at(x, y, i.a + 90, u * HALF), i.a + u * SPREAD, things, bend); r.u = u; r.key = r.hits.map(h => things.indexOf(h.surface) + h.kind).join() + '|' + things.indexOf(r.end); return r };
    const all = [ray(-1)], split = (a, b, deep) => { if (a.key == b.key || !deep) return; const c = ray((a.u + b.u) / 2); split(a, c, deep - 1); all.push(c); split(c, b, deep - 1) }; for (let k = 1; k <= 24; k++) { const b = ray(k / 12 - 1); split(all.at(-1), b, 12); all.push(b) }
    // neighbours that did the same things make one sheet of light
    const sheets = [], same = (a, b, j) => { for (let m = 0; m < j; m++) if (a.hits[m]?.surface != b.hits[m]?.surface || a.hits[m]?.kind != b.hits[m]?.kind) return false; return true };
    const most = Math.max(...all.map(r => r.pts.length - 1));
    for (let j = 0; j < most; j++) { let now = null; for (const r of all) { const last = now?.rays.at(-1); if (r.pts.length - 1 <= j) { now = null; continue } const cut = last && !same(last, r, j); if (!now || cut || last.end != r.end && last.pts.length == j + 2 && r.pts.length == j + 2) { now = { j, rays: [] }; sheets.push(now) } now.rays.push(r) } }
    return sheets.filter(s => s.rays.length > 1).map(({ j, rays }) => { const a = rays.map(r => r.pts[j]), b = rays.map(r => r.pts[j + 1]), m = rays[rays.length >> 1], far = m.pts.slice(0, j + 1).reduce((s, p, q) => q ? s + Math.hypot(p[0] - m.pts[q - 1][0], p[1] - m.pts[q - 1][1]) : 0, 0);
      return { a, b, mid: [m.pts[j], m.pts[j + 1]], far, bent: m.hits.slice(0, j).some(h => h.kind == 'in'), through: m.hits.slice(0, j).map(h => h.item.k), end: m.pts.length == j + 2 ? m.end : null } });
  }
  // do two outlines touch? (all outlines are convex enough: the torch counts as its hull)
  const apart = (P, Q) => P.some((p, j) => { const q = P[(j + 1) % P.length], e = [q[1] - p[1], p[0] - q[0]], lo = Math.min(...P.map(c => c[0] * e[0] + c[1] * e[1])), hi = Math.max(...P.map(c => c[0] * e[0] + c[1] * e[1])), v = Q.map(c => c[0] * e[0] + c[1] * e[1]); return Math.min(...v) >= hi || Math.max(...v) <= lo });
  const touch = (P, Q) => !apart(P, Q) && !apart(Q, P);
  return { SEVEN, colour, core, name, K, rad, deg, norm, at, n, SHAPE, GAP, outline, surfaces, trace, front, wide, touch, HALF };
})();
