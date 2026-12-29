// The Light Lab: take, move and turn things; the light follows at once. Three ways to use it: free lab, a topic, a maze.
const $ = q => document.querySelector(q), scene = $('#scene'), body = document.body, { SEVEN, K, rad, deg, norm, at } = RAYS;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), f1 = v => v.toFixed(1), round = v => Math.round(v) + '°';
let W = 1040, H = 800, TRAY = 654, Z = 1, F = { x: 20, y: 60 }; // the drawing takes the shape of the space it has. F: the corner of the maze's field. Z: how much bigger the tray is drawn (a maze shows a wider field)
const FW = 1800, FH = 1000;
const edges = () => (maze != null ? [[F.x, F.y, F.x + FW, F.y], [F.x + FW, F.y, F.x + FW, F.y + FH], [F.x + FW, F.y + FH, F.x, F.y + FH], [F.x, F.y + FH, F.x, F.y]] : [[0, 0, W, 0], [W, 0, W, TRAY], [W, TRAY, 0, TRAY], [0, TRAY, 0, 0]]).map(([a, b, c, d]) => ({ kind: 'edge', p: [a, b], q: [c, d] }));
const isP = i => PROT.includes(i.k), protArt = kind => i => OBJ.prot(0, 0, i.a, i.big ? 1.6 : .95, kind);

// name, drawing, [where its knob is: angle and distance], layer
const KIND = {
  light: { name: 'Light', art: i => S.src == 'ship' ? SCENE.ship(S.on) : part(S.src == 'laser' ? SCENE.laser(i.a, S.on) : OBJ.torch(i.a, white() ? null : RAYS.colour(S.nm), S.on), i.a, S.src == 'laser' ? 220 : 254), knob: [90, 82], layer: 0 },
  mirror: { name: 'Mirror', art: i => part(OBJ.twoSided(i.a) + (held(i) ? OBJ.clamps(i.a) : '')), knob: [0, 88], layer: 3 },
  block: { name: 'Glass block', art: i => part(OBJ.clear(RAYS.SHAPE.block.map(p => spin(p, i.a)))) + bolts(i), knob: [0, 160], layer: 1 },
  half: { name: 'Half-round block', art: i => part(OBJ.clear(RAYS.SHAPE.half.map(p => spin(p, i.a)))), knob: [-90, 110], layer: 1 },
  prism: { name: 'Prism', art: i => part(OBJ.clear(RAYS.SHAPE.prism.map(p => spin(p, i.a)))) + bolts(i), knob: [-90, 108], layer: 1 },
  water: { name: 'Water tank', art: i => part(OBJ.clear(RAYS.SHAPE.water.map(p => spin(p, i.a)), true)), knob: [0, 174], layer: 1 },
  screen: { name: 'Screen', art: i => part(OBJ.screen(i.a)) + bolts(i), knob: [-90, 118], layer: 1 },
  slit: { name: 'Card with a slit', art: i => part(OBJ.slit(i.a)), knob: [-90, 94], layer: 1 },
  wall: { name: 'Wall', art: i => i.bare ? '' : i.crate ? SCENE.crate(i.w, i.h) : part(EQ.board(i.w / K, i.h / K)), layer: 0 },
  eye: { name: 'Eye', art: () => SCENE.eye(lit), layer: 0 },
  panel: { name: 'Solar panel', art: i => part(EQ.panel(i.a, lit)), layer: 0 },
  half0: { name: 'Protractor, 0 in the middle', art: protArt('half'), knob: [90, 0], layer: 2 },
  p180: { name: 'Protractor, 180°', art: protArt('p180'), knob: [90, 0], layer: 2 },
  p360: { name: 'Protractor, 360°', art: protArt('p360'), knob: [90, 0], layer: 2 }
};
// in a maze some things cannot be moved: a mirror has steel clamps, the others have screws
const held = i => i.fix == 'all' && maze != null, bolts = i => !held(i) ? '' : RAYS.outline({ ...i, x: 0, y: 0 }, 'laser').map(([x, y]) => { const d = Math.hypot(x, y), u = x + x / d * 9, v = y + y / d * 9; return `<circle cx="${f1(u)}" cy="${f1(v + 2)}" r="11" fill="#10161C"/><circle cx="${f1(u)}" cy="${f1(v)}" r="10" fill="#B4C4CE"/><path d="M${f1(u - 6)} ${f1(v - 6)}l12 12" stroke="#3B4853" stroke-width="3.500"/>` }).join('');
const spin = ([u, v], a) => [u * Math.cos(rad(a)) - v * Math.sin(rad(a)), u * Math.sin(rad(a)) + v * Math.cos(rad(a))];
const part = (a, ang = 0, dx = 0) => { const [x, y] = at(0, 0, ang, dx * K); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${K})">${a}</g>` };

// ---- state
const store = (k, v) => { try { return v === undefined ? JSON.parse(localStorage['light-lab-' + k] ?? 'null') : (localStorage['light-lab-' + k] = JSON.stringify(v)) } catch { return null } };
let S, ids = 0, muted = false, sound = false, page = 0, tale = null, every = false, exp = null, maze = null, lit = false, askFirst = store('ask') ?? true, showA = store('angles') ?? false, slow = false, said = new Set;
const guessed = new Set, finished = new Set(store('done') || []), record = store('mazes') || {}, found = new Set; // record: the fewest clicks for each target A to H, and the fewest pieces in mazes 2 to 4
const item = (k, x, y, a) => ({ id: ++ids, k, x, y, a }), byId = id => S.items.find(i => i.id == id), light = () => S.items.find(i => i.k == 'light'), white = () => S.src == 'torch' && S.white;
const pieces = () => S.items.filter(i => !i.fix && !isP(i) && i.k != 'light' && onBench(i)).length;
function begin(fresh) { // the starting table: free lab, a topic, its new case, or a maze
  const e = fresh ? exp.fresh : exp || EXPERIMENTS[0], torch = exp?.torch; slow = false; lit = false;
  S = { items: [], src: exp?.src || (torch ? 'torch' : 'laser'), nm: fresh && e.nm || 660, white: !(fresh && e.nm), amp: .7, on: false, sel: 0, pred: null, given: null, steps: new Set, rows: {}, typed: {}, fresh: fresh ? {} : null, undo: [], note: { a0: {} } };
  const put = (k, x, y, a, fix, on, more) => { const i = Object.assign(item(k, x, y, a), more); if (on) i.on = on; if (fix) i.fix = fix; S.items.push(i); return i.id }, cx = W / 2, cy = TRAY / 2 + 20;
  if (maze != null) { const m = MAZES[maze]; put('light', F.x + m.light[0], F.y + m.light[1], m.light[2], 'place'); if (m.panel) put('panel', F.x + m.panel[0], F.y + m.panel[1], m.panel[2], 'all'); for (const [L, crate] of [[m.walls, 0], [m.crates || [], 1]]) for (const [x, y, w, h] of L) put('wall', F.x + x + w / 2, F.y + y + h / 2, 0, 'all', 0, { w, h, crate }); for (const q of m.fixed || []) put(q.k, F.x + q.x, F.y + q.y, q.a, 'all') }
  else e.set({ light: (x, y, a, fix) => put('light', x, y, a, exp && fix), put: (k, x, y, a, fix, on, more) => put(k, x, y, a, exp && fix, on, more), cx, cy });
  S.sel = S.items.find(i => i.fix == 'place')?.id || 0; if (maze === 0) MIRRORS.reset();
  if (exp && (fresh ? e.line : e.ask.line && askFirst)) { S.pred = { off: 0, ready: false }; if (fresh) { const h = beamNow().hits[0]; S.pred.off = norm(h.came + 180 - h.n) } }
  furnish();
}
const copy = () => JSON.stringify({ items: S.items, src: S.src, nm: S.nm, white: S.white, amp: S.amp, on: S.on, sel: S.sel });
let last = {};
function remember(what) { const t = Date.now(); if (what && last.what == what && t - last.t < 800) return last.t = t; last = { what, t }; S.undo.push(copy()); if (S.undo.length > 60) S.undo.shift() }

// the teacher chooses the sounds on choose-sounds.html; A until then
// his choice by ear, 29 Dec 2026 (choose-sounds.html)
const SND = {}; for (const [n, q] of Object.entries({ lamp: 'c', knob: 'a', put: 'a', pull: 'c', splash: 'a', page: 'a', found: 'a', bravo: 'a', tap: 'a', right: 'b', wrong: 'a' })) (SND[n] = new Audio(`library/sounds/light/${n}-${q}.mp3`)).preload = 'none';
const play = n => { if (!sound) return; const a = SND[n]; a.currentTime = 0; a.volume = n == 'knob' || n == 'page' ? .3 : .6; a.play().catch(() => {}) };

// ---- the light
const onBench = i => i.fix || i.k == 'light' || i.y < TRAY - 8, things = () => S.items.filter(i => !isP(i) && onBench(i)).flatMap(i => RAYS.surfaces(i, S.src)).concat(edges());
const beamNow = (t = things()) => RAYS.trace(...RAYS.front(light(), S.src), light().a, t, w => RAYS.n(white() ? 550 : S.nm, w));

// nothing stands inside another thing: the nearest free place is used
function settle(i, x, y) {
  if (i.fix) return true; // below the edge of the tray a thing is being put away; the light itself always stays on the table
  const [x0, x1, y0, y1] = maze != null ? [F.x + 30, F.x + FW - 30, F.y + 30, F.y + FH - 30] : [80, W - 80, 96, TRAY - 48], top = y => i.k != 'light' && y > TRAY ? Math.min(y, H - 30) : clamp(y, y0, y1); x = clamp(x, x0, x1); y = top(y);
  const free = (u, v) => { if (isP(i) || v > TRAY - 8) return true; const P = RAYS.outline({ ...i, x: u, y: v }, S.src); return !S.items.some(o => o != i && !isP(o) && onBench(o) && RAYS.touch(P, RAYS.outline(o, S.src))) };
  for (let r = 0; r < 420; r += 6) for (let k = 0; k < (r ? 24 : 1); k++) { const [u, v] = at(x, y, k * 15, r); if ((!r || u > x0 && u < x1 && v == top(v)) && free(u, v)) { i.x = u; i.y = v; return true } }
  return false;
}
function hold(i, hits) { // a protractor put on a meeting point stays with it
  let best = null; for (const h of hits) { const d = Math.hypot(h.x - i.x, h.y - i.y); if ((i.on ? h.item.id == i.on : d < 45) && (!best || d < best.d)) best = { d, h } }
  if (best) { i.on = best.h.item.id; [i.x, i.y, i.a] = [best.h.x, best.h.y, best.h.n] }
}

// ---- drawing
const ns = (t, a = {}, html = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); e.innerHTML = html; return e };
const PICK = { mirror: ['mirror', 150, .27, 8, 0], block: ['glass block', 156, .16, 0, 0], half: ['half-round', 140, .21, 16, 90], prism: ['prism', 116, .2, 6, 0], water: ['water', 150, .145, 0, 0], screen: ['screen', 112, .17, 0, 62], slit: ['slit card', 130, .22, -2, 62], half0: ['0 to 90', 126, .33, 22, -90], p180: ['180°', 126, .33, 22, -90], p360: ['360°', 116, .22, -8, -90] };
const tray = () => maze != null ? MAZE.tray : S?.fresh ? [] : exp ? exp.tray : Object.keys(PICK);
scene.innerHTML = EQ.defs + `<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1200"><feGaussianBlur stdDeviation="2.2"/></filter><g id="back"></g><g id="things"></g><g id="posts" pointer-events="none"></g><g id="light-g" pointer-events="none"></g><g id="fronts" pointer-events="none"></g><g id="marks" pointer-events="none"></g><g id="shelf"></g><g id="held"></g><g id="knobs"></g>`;
function furnish() { // the room, the table and the tray, for this size and this topic
  const y0 = 14, V = W / Z, list = tray(), all = list.reduce((s, k) => s + PICK[k][1], 0), g = Math.min(1.25, (V - 124) / all); let x = V / 2 - all * g / 2, back = OBJ.room(W, H, TRAY);
  if (maze != null) back += OBJ.frame(F.x, F.y, FW, FH); if (exp?.src == 'ship') back += SCENE.deep(W, TRAY); const b = $('#back'); if (b.key != back) b.innerHTML = b.key = back;
  $('#shelf').setAttribute('transform', `translate(0 ${f1(TRAY)}) scale(${Z})`); $('#shelf').style.setProperty('--s', g < .85 ? '17px' : `calc(var(--f) / ${Z})`);
  $('#posts').innerHTML = maze == null ? '' : (MAZES[maze].posts || []).flatMap(([a, b, c, d]) => [[a, b], [c, d]]).map(([x, y]) => `<g transform="translate(${f1(F.x + x)} ${f1(F.y + y)})"><rect x="-15" y="-15" width="30" height="30" rx="3" fill="#587182"/><rect x="-15" y="-15" width="30" height="22" rx="3" fill="#B4C4CE"/><rect x="-15" y="-15" width="30" height="7" rx="3" fill="#F7FBFD"/></g>`).join('');
   $('#shelf').innerHTML = list.map(k => { const [name, w0, s, dy, a] = PICK[k], w = w0 * g; x += w; const m = x - w / 2, z = Math.min(1, g * 1.05), p = PROT.includes(k); return `<g class="pick" data-k="${k}" tabindex="0" role="button" aria-label="Take: ${KIND[k].name}"><rect class="bg" x="${f1(m - w * .48)}" y="${y0}" width="${f1(w * .96)}" height="92" rx="10"/><g class="art" transform="translate(${f1(m)} ${f1(y0 + 38 + dy * .8)}) scale(${((p ? s : s / K * .92) * z).toFixed(3)})">${p ? OBJ.prot(0, 0, -90, 1, { half0: 'half' }[k] || k) : KIND[k].art({ a })}</g><text x="${f1(m)}" y="${y0 + 84}">${name}</text></g>` }).join('') + (list.length ? '' : `<text x="${V / 2}" y="64">No help this time!</text>`) + `<g id="drop" pointer-events="none"><rect x="${56 / Z}" y="10" width="${V - 112 / Z}" height="98" rx="12" fill="#10161C" opacity=".85"/><rect x="${56 / Z}" y="10" width="${V - 112 / Z}" height="98" rx="12" fill="none" stroke="#FFD54A" stroke-width="4" stroke-dasharray="14 10"/><text x="${V / 2}" y="64">Let go here to put it away</text></g>`;
}
const knob = ns('g', { class: 'knob', tabindex: 0, role: 'slider', 'aria-valuemin': -180, 'aria-valuemax': 180 }, '<path class="grab" fill="none" stroke="#fff" stroke-opacity="0" stroke-width="54" stroke-linecap="round" pointer-events="stroke"/><g class="face"></g>'), guess = ns('g', { class: 'knob', tabindex: 0, role: 'slider', 'aria-label': 'Your line', 'aria-valuemin': -180, 'aria-valuemax': 180 }, `<circle r="44" fill="#fff" fill-opacity="0"/><circle class="ring" r="32"/><g class="k">${EQ.knob}</g>`);
$('#knobs').append(knob, guess);
const nodes = new Map;
function build() { // one node for each thing, in layers. A node is moved only when the order changed: moving it loses the keyboard focus
  const order = new Map;
  for (const [id, e] of nodes) if (!byId(id)) { e.remove(); nodes.delete(id) }
  for (const i of [...S.items].sort((a, b) => KIND[a.k].layer - KIND[b.k].layer)) {
    let e = nodes.get(i.id);
    if (!e) { e = ns('g', { class: 'item', tabindex: 0, role: 'slider', 'aria-valuemin': -180, 'aria-valuemax': 180 }, `<g class="hit"></g><g class="art"></g><circle class="ring" r="60"/>`); e.dataset.id = i.id; nodes.set(i.id, e) }
    const home = onBench(i) ? $('#things') : $('#held'), k = order.get(home) || 0; order.set(home, k + 1); if (home.childNodes[k] != e) { const had = document.activeElement == e; home.insertBefore(e, home.childNodes[k] || null); if (had) e.focus({ preventScroll: true }) }
  }
}
const text = (x, y, t, c = '#F7FBFD') => `<text x="${f1(clamp(x, 60, W - 60))}" y="${f1(clamp(y, 84, TRAY - 14))}" dominant-baseline="middle" fill="${c}">${t}</text>`;
const dash = (p, c, w, d) => `<path d="${OBJ.path(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}" stroke-linecap="round"/>`;
function angle(h, from, to, value, c, r, name) { // the arc from the normal to the light, with its name, or its number when the teacher wants it
  const d = norm(to - from), m = from + Math.sign(d || 1) * Math.max(Math.abs(d) / 2, r > 100 ? 9 : 24), [x, y] = at(h.x, h.y, m, r + (r > 100 ? 26 : 26));
  return (Math.abs(d) < .5 ? '' : `<path d="M${at(h.x, h.y, from, r).map(f1).join(' ')}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${at(h.x, h.y, to, r).map(f1).join(' ')}" fill="none" stroke="${c}" stroke-width="4"/>`) + text(x, y, showA ? (name ? name + ' ' : '') + round(value) : name || '', c);
}
function marks(hits) { // the normal and the two angles at the place that matters
  const flat = h => h.kind != 'inside' && !(h.kind == 'out' && h.item.k == 'half') ? 0 : 1, main = maze != null ? [] : exp?.src ? hits.filter(h => h.kind == 'mirror') : hits.some(h => h.item.k == 'half') ? [hits.find(h => h.item.k == 'half' && !h.surface.c)] : [hits.find(h => h.kind == 'mirror'), hits.find(h => h.kind == 'in')];
  const show = new Set([...main, ...hits.filter(h => h.item.id == S.sel && !h.surface.c && (maze != null || !exp)).slice(0, 1)].filter(Boolean)), Y = '#FFD54A', V = '#FFFFFF'; let out = '';
  for (const h of show) {
    const p = S.items.find(i => isP(i) && i.on && Math.hypot(i.x - h.x, i.y - h.y) < 2), r = p ? 150 * (p.big ? 1.6 : .95) + 5 : 62, in2 = p ? r : 52, far = r > 100 ? r + 8 : 105;
    out += dash([at(h.x, h.y, h.n, far), at(h.x, h.y, h.n + 180, p?.k == 'p360' ? far : 80)], '#8FF0C0', 3, '9 8');
    if (h.kind == 'mirror') out += h.i < .5 ? showA ? text(...at(h.x, h.y, h.n + 14, r + 34), '0°', Y) : '' : angle(h, h.n, h.came, h.i, Y, r, 'i') + angle(h, h.n, h.went, h.o, Y, r, 'r');
    else if (h.kind == 'in') out += h.i < .5 && !showA ? '' : angle(h, h.n, h.came, h.i, Y, r, 'i') + angle(h, h.n + 180, h.went, h.o, V, in2, 'r');
    else if (h.kind == 'out') out += angle(h, h.n, h.came, h.i, Y, in2, 'i') + angle(h, h.n + 180, h.went, h.o, V, r, 'r');
    else out += angle(h, h.n, h.came, h.i, Y, in2, 'i') + angle(h, h.n, h.went, h.o, V, in2, 'r');
  }
  return out;
}
let gid = 0;
function torchLight(t) {
  const w = white(), dim = .3 + .7 * S.amp, runs = (w ? SEVEN.map(c => c[1]) : [S.nm]).map(c => [c, RAYS.wide(light(), t, m => RAYS.n(c, m, w))]); S.sheets = runs;
  const gap = p => Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]), bright = L => dim * .97 * Math.max(0, 1 - L / 2300) ** 1.4; let out = '', land = ''; gid = 0;
  const sheet = (s, c, o) => { const [p, q] = s.mid, len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < .5) return ''; const id = 'lg' + gid++; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}">${[0, .5, 1].map(k => `<stop offset="${k}" stop-color="${c}" stop-opacity="${(bright(s.far + len * k) * o).toFixed(3)}"/>`).join('')}</linearGradient>` + OBJ.poly([...s.a, ...[...s.b].reverse()], `url(#${id})`) };
  const mark = (s, c) => s.end?.kind == 'screen' ? `<path d="${OBJ.path(s.b)}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" style="mix-blend-mode:screen"/>` : '';
  if (w) { const s0 = runs[3][1].filter(s => !s.bent); out += s0.map(s => sheet(s, '#FFF1C8', .85)).join(''); land += s0.map(s => mark(s, '#fff')).join('') }
  out += `<g style="isolation:isolate">${runs.map(([c, sh]) => sh.filter(s => !w || s.bent).map(s => { land += mark(s, RAYS.colour(c)); return sheet(s, RAYS.colour(c), w ? clamp(30 / Math.max(1, gap(s.a) / 2 + gap(s.b) / 2), .2, 1) : .85).replace('<path', '<path style="mix-blend-mode:screen"') }).join('')).join('')}</g>`;
  return `<g filter="url(#soft)">${out}</g><g style="isolation:isolate">${land}</g>`;
}
// the seven colours on the screen, close up
const landed = () => { if (!S.sheets || !white()) return null; const c = S.sheets.map(([, sh]) => sh.find(s => s.end?.kind == 'screen' && s.bent)); return c.some(s => !s) || new Set(c.map(s => s.end.item.id)).size > 1 ? null : c };
const middle = s => [(s.b[0][0] + s.b.at(-1)[0]) / 2, (s.b[0][1] + s.b.at(-1)[1]) / 2], broad = s => Math.hypot(s.b[0][0] - s.b.at(-1)[0], s.b[0][1] - s.b.at(-1)[1]);
function rainbow() { const c = landed(); if (!c) return false; const [a, b] = [middle(c[0]), middle(c[6])]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.2 * broad(c[3]) }
function closeUp() {
  if (!rainbow()) return ''; const c = landed(), i = c[0].end.item, order = c.map((s, k) => [middle(s), k]).sort((a, b) => a[0][1] - b[0][1] || a[0][0] - b[0][0]), m = middle(c[3]), h = 25, w = 124, x = clamp(m[0] + (m[0] + w + 90 > W - 50 ? -w - 80 : 50), 60, W - w - 40), y = clamp(m[1] - h * 3.5, 100, TRAY - h * 7 - 16);
  return `<path d="M${f1(m[0])} ${f1(m[1])}L${f1(x < m[0] ? x + w : x)} ${f1(y)}V${f1(y + h * 7)}Z" fill="#fff" opacity=".13"/><rect x="${f1(x - 4)}" y="${f1(y - 4)}" width="${w + 8}" height="${h * 7 + 8}" rx="9" fill="#fff"/>` + order.map(([, k], j) => `<rect x="${f1(x)}" y="${f1(y + j * h)}" width="${w}" height="${h + .5}" fill="${RAYS.colour(SEVEN[k][1])}"/><text class="band" x="${f1(x + w / 2)}" y="${f1(y + j * h + h / 2 + 1)}" dominant-baseline="middle">${SEVEN[k][0]}</text>`).join('');
}
function guessLine(b) { // the student's dotted line, before the light is on
  const h = b.hits[0]; if (!h) return null; const a = h.n + S.pred.off, [dx, dy] = [Math.cos(rad(a)), Math.sin(rad(a))], room = Math.min(dx > 0 ? (W - 60 - h.x) / dx : dx < 0 ? (60 - h.x) / dx : 999, dy > 0 ? (TRAY - 40 - h.y) / dy : dy < 0 ? (90 - h.y) / dy : 999); return { h, a, tip: at(h.x, h.y, a, clamp(room, 60, 205)), from: b.pts[0] };
}
let beam;
function draw() {
  build(); const t = things(); beam = beamNow(t);
  const near = beam.hits; for (const p of S.items) if (isP(p) && p.on) byId(p.on) ? hold(p, near) : p.on = 0;
  lit = S.on && (beam.end?.kind == 'panel' || beam.end?.item?.k == 'eye');
  for (const i of S.items) {
    const e = nodes.get(i.id), key = [f1(i.a), i.big, i.k == 'light' && S.src + S.on + (white() ? 0 : S.nm), (i.k == 'panel' || i.k == 'eye') && lit].join(); e.setAttribute('transform', `translate(${f1(i.x)} ${f1(i.y)})`);
    if (e.key != key) { e.key = key; e.querySelector('.art').innerHTML = KIND[i.k].art(i); e.classList.toggle('still', i.fix == 'all' && i.k != 'light'); if (!isP(i)) e.querySelector('.hit').innerHTML = `<path d="${OBJ.path(RAYS.outline({ ...i, x: 0, y: 0 }, S.src))}Z" fill="#fff" fill-opacity="0" stroke="#fff" stroke-opacity="0" stroke-width="${34 * Z}" stroke-linejoin="round" pointer-events="all"/>` }
    e.setAttribute('aria-label', label(i)); e.setAttribute('aria-valuenow', Math.round(norm(i.a))); e.setAttribute('aria-valuetext', round(norm(i.a)) + (i.k == 'light' ? S.on ? ', on' : ', off' : ''));
  }
  S.sheets = null;
  const hue = S.src == 'ship' ? '#FFC22E' : RAYS.colour(S.nm);
  $('#light-g').innerHTML = !S.on ? '' : S.src == 'torch' ? torchLight(t) : OBJ.beam(beam.pts, hue, RAYS.core(hue), slowOn() ? .12 : S.amp / .7) + (slowOn() ? '' : [...beam.hits.map(h => [h.x, h.y]), ...(beam.end?.kind == 'screen' ? [beam.pts.at(-1)] : [])].map(p => S.src == 'ship' ? EQ.spark(...p).replace('#FF7A86', '#FFD54A') : EQ.spark(...p)).join(''));
  waves();
  let m = S.on ? marks(beam.hits) + closeUp() : ''; const g = S.pred && !(S.pred.shown && !S.on) ? S.pred.shown || guessLine(beam) : null;
  if (g) { const p = [...(S.pred.shown ? [] : [g.from]), [g.h.x, g.h.y], g.tip]; m += dash(p, '#5A3B00', 9, '1 16') + dash(p, '#FFD54A', 6, '1 16') + text(g.tip[0], g.tip[1] + (g.tip[1] > TRAY - 90 ? -46 : 46), S.pred.shown || S.pred.ready ? 'Your line' : 'Drag me', '#FFD54A') }
  $('#marks').innerHTML = m;
  guess.style.display = g && !S.pred.shown ? '' : 'none'; if (g) { guess.setAttribute('transform', `translate(${f1(g.tip[0])} ${f1(g.tip[1])}) rotate(${f1(g.a)})`); guess.querySelector('.k').classList.toggle('nudge', !S.pred.ready); guess.setAttribute('aria-valuenow', Math.round(S.pred.off)) }
  const s = byId(S.sel); knob.style.display = s && s.fix != 'all' && onBench(s) && !(g && !S.pred.shown && !S.pred.ready && s.k != 'light') ? '' : 'none';
  if (s && s.fix != 'all') { const [a, r] = KIND[s.k].knob, held = S.items.find(p => isP(p) && p.on == s.id), R = isP(s) || held ? 150 * ((held || s).big ? 1.6 : .95) + 26 : r, out = k => { const [x, y] = at(s.x, s.y, s.a + a + k, R); return x < 50 || x > W - 50 || y < 90 || y > TRAY - 24 }; if (!drag?.turn) S.flip = [0, 180, 90, -90].find(k => !out(k)) || 0; knob.setAttribute('transform', `translate(${f1(s.x)} ${f1(s.y)}) rotate(${f1(s.a + a + S.flip)})`);
    if (knob.R != R + Z) { knob.R = R + Z; knob.querySelector('.grab').setAttribute('stroke-width', 54 * Z); knob.querySelector('.face').innerHTML = OBJ.turner(R); const h = Math.min(60, 40 / R * 57.3); knob.querySelector('.grab').setAttribute('d', `M${at(0, 0, -h, R).map(f1).join(' ')}A${R} ${R} 0 0 1 ${at(0, 0, h, R).map(f1).join(' ')}`) }
    knob.setAttribute('aria-label', 'Turn the ' + label(s).toLowerCase()); knob.setAttribute('aria-valuenow', Math.round(norm(s.a)));
    if (drag?.turn) $('#marks').innerHTML += `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${R}" fill="none" stroke="#FFD54A" stroke-width="2.500" stroke-dasharray="2 9" stroke-linecap="round" opacity=".8"/>` + text(...at(s.x, s.y, s.a + a + S.flip, R + 44), 'turned ' + round(Math.abs(norm(s.a - drag.a))), '#FFD54A') }
  $('#drop').classList.toggle('on', !!drag?.item && !onBench(drag.item) && !drag.tap);
  waveCard(); $('#chosen').hidden = !s || s.fix == 'all'; if (s) { $('#which').textContent = isP(s) ? 'Protractor' : label(s); $('#away').hidden = s.k == 'light' || !!s.fix }
  $('#slow').hidden = maze != null || S.src == 'torch' || !!exp && !exp.slow; $('#slow').setAttribute('aria-pressed', slow)
}
let asked = 0; const later = () => asked ||= requestAnimationFrame(() => { asked = 0; draw() });
const label = i => i.k == 'light' ? { laser: 'Laser', torch: 'Torch', ship: 'The lamp on the ship' }[S.src] : KIND[i.k].name;

// ---- slow motion: real wave fronts. Many rays side by side; the points that the light reaches at the same moment make one line, so it bends and folds by itself
const slowOn = () => slow && S.src == 'laser' && S.on, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let bundle = null;
function waves() {
  const g = $('#fronts'); if (!slowOn()) { bundle = null; g.innerHTML = ''; return }
  const t = things(), l = light(), half = beam.hits.some(h => h.surface.c) ? 13 : 32, n = 17, N = w => RAYS.n(S.nm, w), [x, y] = RAYS.front(l, S.src);
  bundle = Array.from({ length: n }, (_, k) => { const r = RAYS.trace(...at(x, y, l.a + 90, half * (k / (n - 1) * 2 - 1)), l.a, t, N); let s = 0; return r.pts.slice(1).map((q, j) => { const p = r.pts[j], h = r.hits[j - 1], m = !h || h.kind == 'out' ? 1 : h.kind == 'mirror' ? 1 : N(h.on == 'water'), d = Math.hypot(q[0] - p[0], q[1] - p[1]) * m, e = { p, q, from: s, to: s + d }; s += d; return e }) });
  g.innerHTML = `<g fill="none" stroke="${RAYS.colour(S.nm)}" stroke-width="${f1(half / 6)}" opacity=".28">${bundle.map(r => `<path d="${OBJ.path([r[0].p, ...r.map(e => e.q)])}"/>`).join('')}</g><path class="fr" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" opacity="${(.35 + S.amp * .6).toFixed(2)}"/>`; front(still ? 0 : performance.now());
}
function front(t) {
  if (!bundle) return; const lam = S.nm / 660 * 40, end = Math.max(...bundle.map(r => r.at(-1).to)); let d = '';
  for (let s = t / 1000 * 42 % lam; s < end; s += lam) { let last = null; for (const r of bundle) { const e = r.find(e => s >= e.from && s <= e.to); if (!e) { last = null; continue } const k = (s - e.from) / (e.to - e.from), p = [e.p[0] + (e.q[0] - e.p[0]) * k, e.p[1] + (e.q[1] - e.p[1]) * k]; d += (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 26 ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); last = p } }
  $('#fronts .fr')?.setAttribute('d', d);
}
$('#slow').onclick = () => { slow = !slow; if (slow && !S.on && !wait()) flick(); if (slow && wait()) { slow = false; return flick() } if (slow) say(exp?.id == 'reflect' || hit(beam.hits, 'mirror') ? 'slowm' : exp?.waves || !beam.hits.length ? 'slowf' : 'slow'); done() };

// ---- the wave, standing still: drag the dot up for amplitude, sideways for wavelength
$('#nm').style.setProperty('--spectrum', `linear-gradient(90deg,${Array.from({ length: 31 }, (_, k) => RAYS.colour(400 + k * 10)).join()})`);
$('#wave').innerHTML = '<g id="wv" pointer-events="none"></g><g id="dot" tabindex="0" role="slider" aria-valuemin="400" aria-valuemax="700"><circle r="24" fill="#fff" fill-opacity="0"/><circle r="10" fill="#fff" stroke="#10161C" stroke-width="3"/></g>';
const MID = 66, tall = () => 6 + S.amp * 32, SPLIT = 205;
function waveCard() {
  const g = S.on && beam.hits.find(h => h.kind == 'in'), w = white(), nm = w ? 660 : S.nm, l = nm / 10, A = tall(), N = g ? RAYS.n(w ? 550 : nm, g.on == 'water') : 1;
  const curve = nm => { let d = ''; for (let x = 0; x <= 340; x += 1) d += (x ? 'L' : 'M') + x + ' ' + f1(MID - A * Math.sin(2 * Math.PI * (x < SPLIT ? x : SPLIT + (x - SPLIT) * N) / (nm / 10))); return d }; // no jump where the glass begins: only the length changes
  const c1 = l * 1.25, c2 = l * 2.25, line = 'stroke="#DCE7EC" stroke-width="2"';
  const html = (g ? `<rect x="${SPLIT}" y="8" width="${340 - SPLIT}" height="112" rx="6" fill="${g.on == 'water' ? '#2F86BE' : '#7FA8BA'}" opacity=".38"/><text x="${(SPLIT + 340) / 2}" y="116">in ${g.on}: ${w ? 'shorter' : Math.round(nm / N) + ' nm'}</text>` : '') + `<path d="M0 ${MID}H340" stroke="#5E7484" stroke-width="1.500" stroke-dasharray="4 5"/>` + (w ? SEVEN.map(([, v]) => `<path d="${curve(v)}" fill="none" stroke="${RAYS.colour(v)}" stroke-width="2.500" opacity=".85"/>`).join('') : `<path d="${curve(nm)}" fill="none" stroke="${RAYS.colour(nm)}" stroke-width="4" stroke-linejoin="round"/>`)
    + (w ? '' : `<path d="M${c1} ${MID - A - 13}V14M${c2} ${MID - A - 4}V14M${c1 + 1} 19H${c2 - 1}m-7 -5l7 5-7 5M${c1 + 8} 14l-7 5 7 5" fill="none" ${line}/><text x="${c2 + 44}" y="23">wavelength</text>`) + `<path d="M${l * .75} ${MID + 2}V${MID + A - 2}m-4 -5l4 5 4 -5" fill="none" ${line} ${A < 14 ? 'opacity="0"' : ''}/><text x="${Math.max(38, l * .75)}" y="${Math.min(118, MID + A + 14)}">amplitude</text>`;
  const q = $('#wv'); if (q.key != html) { q.innerHTML = q.key = html; $('#dot').setAttribute('transform', `translate(${f1(c1)} ${f1(MID - A)})`) }
  $('#dot').setAttribute('aria-valuenow', nm); $('#dot').setAttribute('aria-label', 'The wave. Up and down: amplitude. Left and right: wavelength'); $('#dot').setAttribute('aria-valuetext', `${nm} nanometres, amplitude ${Math.round(S.amp * 100)} percent`);
  $('#v-c').textContent = w ? 'White' : RAYS.name(nm); $('#v-l').textContent = w ? '400–700 nm' : nm + ' nm'; $('#v-f').textContent = w ? 'many' : Math.round(299792 / nm) + ' THz';
  $('#nm').value = nm; $('#nm').style.setProperty('--now', w ? '#fff' : RAYS.colour(nm)); $('#white').hidden = S.src != 'torch'; $('#white').setAttribute('aria-pressed', w);
  document.querySelectorAll('#src button').forEach(b => b.setAttribute('aria-pressed', b.dataset.src == S.src));
}
// the gate: the same wave moving. Every top that passes the gate is one dot. All colours move at the same speed, so short waves send more
const GATE = { v: 100, time: 5, x: 292, t0: 0, seen: 0, nm: 0, red: Math.floor(500 / 66) };
function gate(now) {
  const g = $('#gate'); if (!g.offsetParent && !g.getClientRects().length) return; const w = white(), nm = S.nm, l = nm / 10; if (GATE.nm != nm || w != GATE.w) { Object.assign(GATE, { nm, w, t0: now, seen: 0 }) }
  let t = still ? GATE.time : (now - GATE.t0) / 1000; if (t > GATE.time + 1.6) { GATE.t0 = now; GATE.seen++; t = 0; if (!drag) done() } if (still) GATE.seen = 1;
  const run = Math.min(t, GATE.time), n = Math.floor(run * GATE.v / l + 1e-6), c = RAYS.colour(nm), A = 6 + S.amp * 14; let d = ''; for (let x = 0; x <= 340; x += 2) d += (x ? 'L' : 'M') + x + ' ' + f1(30 - A * Math.cos(2 * Math.PI * (GATE.x - x + t * GATE.v) / l - 2 * Math.PI * GATE.v * 0 / l)); // a top is at the gate when t = 0
  const dots = (k, y, c) => Array.from({ length: k }, (_, i) => `<circle cx="${14 + i * 17}" cy="${y}" r="6" fill="${c}"/>`).join(''), hitNow = n && (run * GATE.v / l) % 1 < .25 && t < GATE.time;
  g.innerHTML = w ? '<text x="170" y="60">Choose one colour to count its waves</text>' : `<path d="${d}" fill="none" stroke="${c}" stroke-width="4"/><path d="M${GATE.x} 6V56" stroke="${hitNow ? '#fff' : '#D39E37'}" stroke-width="${hitNow ? 7 : 5}" stroke-linecap="round"/><text x="${GATE.x + 26}" y="58">gate</text><text class="l" x="4" y="80">${RAYS.name(nm)}: ${n} wave${n == 1 ? '' : 's'}</text>${dots(n, 94, c)}<text class="l" x="4" y="122">Red, in the same time: ${GATE.red}</text>${dots(GATE.red, 136, RAYS.colour(660))}`;
}
(function tick(now) { requestAnimationFrame(tick); if (!now) return; if (bundle && !still) front(now); gate(now) })();
function tune(nm, amp) { if (S.src == 'torch' && nm != null) S.white = false; if (nm != null) S.nm = clamp(Math.round(nm / 5) * 5, 400, 700); if (amp != null) S.amp = clamp(amp, 0, 1); later() }

// ---- the topics
const C = { get nm() { return S.nm }, get slow() { return slowOn() }, get seen() { return lit }, get prot() { return S.items.some(i => isP(i) && i.on) }, get counted() { return GATE.nm == S.nm ? GATE.seen : 0 }, get laser() { return S.src == 'laser' }, get thin() { const s = S.items.find(i => i.k == 'slit' && onBench(i)), q = s && offLine(s); return !!q && q.along > 0 && Math.abs(q.off) < 4 }, rainbow, onScreen: () => !!S.sheets && white() && S.sheets.some(([, sh]) => sh.some(s => s.bent && s.end?.kind == 'screen')), turned: k => Math.max(0, ...S.items.filter(i => i.k == k).map(i => Math.abs(norm(i.a - (S.note.a0[i.id] ??= i.a))))), get ampHi() { return S.note.ah }, get ampLo() { return S.note.al }, get nmHi() { return S.note.nh }, get nmLo() { return S.note.nl } };
const wait = () => !!exp && (S.fresh ? S.fresh.given == null : askFirst && S.given == null && !guessed.has(exp.id)); // the switch waits for a prediction
const stepsDone = () => S.steps.size == exp.steps.length, rowsDone = () => !exp.table || (exp.table.free ? Object.keys(S.rows).length == exp.table.free : exp.table.ask.every(v => S.rows[v] != null)), all = () => stepsDone() && rowsDone();
function check() { // only when nothing is being dragged, so passing by does not count
  if (!S.on || S.fresh) return; const n = S.note, H = beam.hits;
  if (maze != null) { if (maze && lit && !n.won) { n.won = true; const p = pieces(), b = MAZES[maze].best, old = record[maze]; record[maze] = Math.min(old ?? 99, p); store('mazes', record); play('right'); bravo('maze'); tell(p < b ? MAZE.beat : p == b ? MAZE.same : MAZE.own) } else if (!lit) n.won = false; return }
  C.turned('mirror'); n.ah = Math.max(n.ah ?? S.amp, S.amp); n.al = Math.min(n.al ?? S.amp, S.amp); if (!white()) { n.nh = Math.max(n.nh ?? S.nm, S.nm); n.nl = Math.min(n.nl ?? S.nm, S.nm) }
  if (!exp) { for (const [k, t] of [['rainbow', rainbow()], ['tir', hit(H, 'inside')], ['in', hit(H, 'in')], ['mirror', hit(H, 'mirror')]]) if (t && !found.has(k)) { found.add(k); say(k); play('found'); break } return }
  let more = false; exp.steps.forEach(([, , test], k) => { if (!S.steps.has(k) && test(H, C)) { S.steps.add(k); more = true; if (exp.now?.[0] == k) tell(exp.now[1]) } });
  if (!more) return; if (!stepsDone()) play('knob'); else if (exp.table && !rowsDone()) { play('knob'); tell(['Good! Now write down your readings.', 'tip'], true) } else return finish(); follow();
}
function finish() { play('right'); finished.add(exp.id); store('done', [...finished]); bravo(exp.id); const a = exp.ask; tell([exp.cheer + (S.given == null || a.line ? '' : S.given == a.answer ? ' And your prediction was right!' : ''), 'thumbs']); follow() }
const follow = () => { list(); if (exp.waves && !stepsDone()) return; /* the wave must stay in sight */ ($('.big') && all() ? $('.big') : $('.now, tr.next'))?.scrollIntoView({ block: all() ? 'start' : 'nearest' }) }; // the next step, or the answers, come into view by themselves
function mistakes() { // not too often
  if (!S.on || exp || maze != null || Date.now() - (mistakes.t || 0) < 20000) return; const H = beam.hits, there = k => S.items.some(i => i.k == k && onBench(i)); let k = null;
  if (white() && H.some(h => h.item.k == 'prism') && there('screen') && !there('slit')) k = 'slit'; else if (S.src == 'laser' && there('slit') && there('screen') && H.some(h => h.kind == 'in')) k = 'laser'; else if (!H.length && beam.end?.kind == 'edge' && S.items.some(i => !['light', 'screen', 'slit'].includes(i.k) && !isP(i))) k = 'miss';
  if (k) { mistakes.t = Date.now(); say(k, true) }
}
function done() { draw(); check(); list(); mistakes() } // after every finished change

// one reading: the light must really be there, and the number must be right within 2 degrees
function reading(v, value) {
  const t = exp.table, H = beam.hits, u = t.unit ?? '°', bad = m => { play('wrong'); tell(m, true) }; if (!S.on) return bad(['Switch the light on first.', 'tip']);
  const a = t.first(H, C), b = t.second(H, C), what = exp.waves ? 'The wavelength' : 'i'; if (a == null || Math.abs(a - v) > (t.tol || .5)) return bad([`${what} is not ${v}${u} yet. ${exp.waves ? 'Slide the spectrum.' : 'Read it with a protractor and turn a little more.'}`, 'tip']);
  if (t.yes ? value != b : !(Math.abs(value - b) <= 2.5)) return bad(t.yes ? ['Look again. Does any light leave the flat side?', 'tip'] : value !== '' && Math.abs(value - b) <= 6 ? SAY.near : exp.waves ? ['Look at the frequency above the spectrum.', 'tip'] : SAY.read);
  S.rows[v] = value; if (rowsDone()) return finish(); play('knob'); say2(); follow();
}
// a row of the empty table: the student chooses the angle, and writes both numbers
function measured(row, v) {
  const t = exp.table, bad = m => { play('wrong'); tell(m, true) }, now = S.on && [t.first(beam.hits, C), t.second(beam.hits, C)]; if (!S.on) return bad(['Switch the light on first.', 'tip']); if (now[0] == null) return bad(['The light must meet it first. Turn it a little.', 'tip']);
  if (now[0] < 5) return bad(['Turn it a little more. Then i is easier to read.', 'tip']); if (Object.values(S.rows).some(([i]) => Math.abs(i - now[0]) < 4)) return bad(['You have this angle already. Turn to a new angle.', 'tip']);
  const off = v.map((x, k) => x === '' ? 99 : Math.abs(x - now[k])), k = off[0] > 2.5 ? 0 : 1; if (off[k] > 2.5) return bad(off[k] <= 6 ? SAY.near : [`Look at ${'ir'[k]} again. Read from the green line, the normal, to the light.`, 'tip']);
  S.rows[row] = v; if (rowsDone()) return finish(); play('knob'); say2(); follow();
}
const say2 = () => tell([`Good reading! ${['', 'One', 'Two', 'Three', 'Four'][(exp.table.free || exp.table.ask.length) - Object.keys(S.rows).length]} more.`, 'thumbs']);

// ---- Mr. Aruvi, always in his own place above the right side
function tell([words, pose], keep) { // keep: a hint or a mistake, shown also when he is muted
  const h = $('#him'); h.hidden = muted && !keep; h.classList.toggle('no', muted); $('#him p').textContent = words; $('#him img').src = face(body.classList.contains('measure') ? '' : topic(), pose);
}
const say = (k, keep) => tell(SAY[k], keep), hook = () => maze != null ? maze ? MAZE.hook : MAZE.first : exp ? exp.hook : FREE;

// ---- the story before each topic: a picture, and he talks. Muted: only the picture
const topic = () => maze != null ? 'maze' : !exp ? 'light' : exp.id == 'noprism' ? 'water' : exp.id;
const lesson = ([h, L, law], k) => `<h2>${h}</h2>${SCENE.learn[k]}${L.map(([a, b]) => `<p class="word"><b>${a}:</b> ${b}</p>`).join('')}<p class="law">${law}</p>`;
function story(n) {
  const k = topic(), s = STORY[k], words = s.talk[n]; tale = n; body.classList.add('story'); $('#story').hidden = false;
  if (story.k != k) { story.k = k; const pic = $('#pic'); if (k == 'refract') PENCIL.play(pic, pencilSays); else pic.innerHTML = s.pics ? [...new Set(s.pics)].map(p => `<img data-p="${p}" src="scenes/s-${p}.svg" alt="">`).join('') : k == 'wave' ? LAKE.map(w => `<img class="w w-${w}" src="scenes/wave/${w}.svg" alt="">`).join('') : SCENE[k] ? `<svg viewBox="0 0 1040 748">${BLUR}${SCENE[k]()}</svg>` : `<img src="scenes/s-${k}.svg" alt="">`; $('#over').innerHTML = s.pics?.includes('look') ? '<img data-p="look" src="scenes/s-look-top.svg" alt="">' : ''; if (k == 'wave') sail(); $('#today-in').innerHTML = `<p class="k">Today</p><h2>${s.learn[0]}</h2>${SCENE.learn[k]}${k == 'light' ? '<p class="law">Light is a wave.<br>Speed: 300,000 km in 1 second</p>' : ''}<p>First listen to the story. Then you do it yourself.</p>`; $('#learn').innerHTML = lesson(s.learn, k) }
  document.querySelectorAll('#stage [data-p]').forEach(e => e.style.display = e.dataset.p == s.pics[n] ? '' : 'none'); $('#big').style.cssText = s.bigs?.[n] || s.big || '';
  $('#big').src = face(k, s.poses?.[n] || s.pose); $('#today .go').textContent = START[k] || 'Start the experiment'; const laser = words.startsWith('LASER'); $('#words').hidden = muted || !laser; if (laser) $('#words').innerHTML = LASER.map(([l, w], i) => `<p style="animation-delay:${.3 + i * .45}s"><b>${l}</b>${w}</p>`).join('');
  const last = n == s.talk.length - 1, next = $('#step [data-t=next]'); $('#step [data-t=back]').disabled = !n; next.classList.toggle('end', last); next.querySelector('b').textContent = last ? 'Start' : ''; next.setAttribute('aria-label', last ? $('#today .go').textContent : 'Next'); $('#dots').innerHTML = s.talk.map((_, i) => `<i class="${i < n ? 'was' : i == n ? 'now' : ''}"></i>`).join(''); speak(words, reading_time(words) + (laser ? 5000 : 0));
}
// any picture, as big as the screen
function zoom(html) { const d = $('#zoom'); d.querySelector('div').innerHTML = html; d.showModal(); d.scrollTop = 0 }
$('#zoom button').onclick = () => $('#zoom').close(); $('#zoom').onclick = e => { if (e.target == $('#zoom')) $('#zoom').close() };
// each line stays long enough to read it, then the next one comes by itself; the last one stays. shortcut: 1.5 s and 0.4 s for each word is a guess for slow readers; change it when he has tried it in class
const reading_time = w => 1500 + 400 * w.split(' ').length, START = { light: 'Start the free lab', maze: 'Start the maze' }, LAKE = ['sky', 'cloud1', 'cloud2', 'land', 'birds', 'far', 'boat', 'duck', 'water', 'ripple', 'near', 'mark', 'words'];
let paused = false; // the student stopped the story
function speak(words, ms = reading_time(words)) {
  const n = tale, now = $('#dots .now'); $('#bub p').textContent = words; bubble(); clearTimeout(speak.t); now.style.animation = 'none'; void now.offsetWidth; now.style.animation = ''; now.style.setProperty('--t', ms + 'ms'); $('#step').classList.toggle('still', paused); const p = $('#step [data-t=pause]'); p.setAttribute('aria-pressed', paused); p.setAttribute('aria-label', `Line ${n + 1} of ${STORY[topic()].talk.length}. ${paused ? 'Go on' : 'Pause'}`);
  if (!paused && n < STORY[topic()].talk.length - 1) speak.t = setTimeout(function on() { if (document.hidden) return speak.t = setTimeout(on, 1000); play('page'); story(n + 1) }, ms);
}
const pencilSays = k => { if (k != 'in') play(k == 'out' ? 'pull' : 'splash'); if (tale != null && k != 'splash') speak(k == 'out' ? 'It is straight! The pencil was never broken.' : 'Look! In the water it looks broken again.') };
// the lake: in one round the wave goes on by one wave. The duck goes round a small circle, as things on water do, stays on the surface and leans with it
function sail() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const N = 40, A = 24, k = 2 * Math.PI / 220, go = { duration: 5000, iterations: Infinity }, frames = lean => Array.from({ length: N + 1 }, (_, j) => { const t = 2 * Math.PI * j / N, x = 13 * Math.sin(t), y = A - A * Math.cos(k * x - t), a = lean * deg(Math.atan(A * k * Math.sin(k * x - t))); return { transform: `translate(${(x / 10.4).toFixed(3)}%,${(y / 7.48).toFixed(3)}%) rotate(${a.toFixed(2)}deg)` } }), t0 = document.timeline.currentTime;
  for (const [w, f] of [['duck', frames(.62)], ['ripple', frames(.8)], ['water', ['none', 'translateX(17.4603%)']], ['far', ['none', 'translateX(17.4603%)']], ['near', ['none', 'translateX(17.4603%)']]]) { const e = $('#pic .w-' + w); if (e) e.animate(Array.isArray(f) && typeof f[0] == 'string' ? { transform: f } : f, go).startTime = t0 }
}
function bubble() { // just above his head, its point beside his face. The words stay big enough on a small screen
  if (tale == null) return; const r = $('#room'), w = r.clientWidth, h = r.clientHeight, k = Math.min(w / 1040, h / 748), x0 = (w - 1040 * k) / 2, y0 = (h - 748 * k) / 2, s = STORY[topic()], [x, y] = s.ats?.[tale] || s.at, b = $('#bub'), f = clamp(20 * k, 14, 26); Object.assign($('#stage').style, { left: x0 + 'px', top: y0 + 'px', width: 1040 * k + 'px', height: 748 * k + 'px' });
  const out = k < .5 && !!s.busy?.includes(tale); body.classList.toggle('aside', out); if (out) { const t = $('#today').getBoundingClientRect(); b.classList.toggle('under', t.top > r.getBoundingClientRect().top + 9); b.style.cssText = `font-size:${f}px;left:${t.left + 14}px;top:${t.top + 12}px;width:${t.width - 28}px`; return }
  const tip = x0 + x * k, right = Math.min(w - 8, tip - f * .35), wide = Math.min(f * 18, right - 8); b.style.cssText = `font-size:${f}px;width:${wide}px;right:${w - right}px;--tail:${right - tip}px`; b.style.top = Math.max(8, y0 + y * k - f * 1.6 - b.offsetHeight) + 'px';
}
function endStory() { if (tale == null) return; tale = null; clearTimeout(speak.t); body.classList.remove('story', 'aside'); $('#story').hidden = true; if (body.classList.contains('wide')) size(); tell(hook()); done() }
$('#step').onclick = e => { const t = e.target.closest('button')?.dataset.t, n = STORY[topic()].talk.length; if (!t) return; if (t == 'pause') { paused = !paused; story(tale) } else if (t == 'back') story(Math.max(0, tale - 1)); else if (tale == n - 1) endStory(); else story(tale + 1); if (tale === 0 && t == 'back') $('#step [data-t=next]').focus({ preventScroll: true }) };
$('#today .go').onclick = endStory;

// ---- where we are: free lab, a topic, or the maze
const BLUR = EQ.defs, TABS = [['', 'Free lab'], ['measure', 'How to measure'], ...EXPERIMENTS.map(e => [e.id, e.title]), ['maze', 'Maze']];
$('#nav').innerHTML = TABS.map(([id, t]) => `<button data-go="${id}">${t}</button>`).join('');
$('#nav').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.go) };
function go(id, level) {
  if (id == 'measure') return how(true); how(false); bye();
  const tab = level == null; level ||= 0; exp = EXPERIMENTS.find(e => e.id == id) || null; maze = id == 'maze' ? level : null; S = null; size(); begin(); list.key = ''; page = 0; $('#scroll').scrollTop = 0; body.classList.toggle('grid', maze === 0); done(); if (tab) { paused = false; story(0); $('#today .go').focus({ preventScroll: true }) } else tell(hook());
}
// how to use a protractor: right, wrong, and a task. What is on the bench stays as it is
function how(on) {
  if (on == body.classList.contains('measure')) return; if (on) endStory(); body.classList.toggle('measure', on); $('#measure').hidden = $('#rules').hidden = !on; bye(); if (!on) { if (S) { list(); tell(hook()) } return } MEASURE.draw(); $('#measure').scrollTop = 0; rules(); list(); tell(HOW.hook);
}
function rules() { const n = MEASURE.score(), left = MEASURE.left(); $('#rules').innerHTML = `<h2>How to measure</h2>${HOW.rules.map(([a, b], k) => `<p class="word"><b>${k + 1}. ${a}:</b> ${b}</p>`).join('')}<p class="law">i and r are never more than 90°</p><p class="more">Your turn: ${n} of ${MEASURE.TASK.length} right</p>${left ? '' : '<button class="go plain" data-h="again">Try the task again</button>'}<button class="go" data-h="back">${maze != null ? 'Back to the maze' : exp ? 'Back to ' + exp.title : 'Back to the free lab'}</button>` }
MEASURE.zoom = zoom; MEASURE.tell = ok => { play(ok ? 'right' : 'wrong'); rules(); const left = MEASURE.left(), n = MEASURE.score(); if (left) tell(ok ? HOW.yes : HOW.no); else if (n == MEASURE.TASK.length) { tell(HOW.all); bravo('measure') } else tell(HOW.end(n)) };
$('#rules').onclick = e => { const h = e.target.dataset.h; if (h == 'back') how(false); else if (h) { MEASURE.again(); rules(); tell(HOW.hook) } };
// Isaac comes to say well done, and goes by himself
function bravo(k) { if (muted) return; const b = $('#bravo'); b.querySelector('p').textContent = BRAVO[k]; b.hidden = false; b.classList.remove('off'); play('bravo'); clearTimeout(bravo.t); bravo.t = setTimeout(() => { b.classList.add('off'); bravo.t = setTimeout(bye, 500) }, reading_time(BRAVO[k]) + 1500) }
function bye() { clearTimeout(bravo.t); $('#bravo').hidden = true }
const options = (o, given, off) => o.map((w, k) => `<button data-say="${k}" aria-pressed="${given == k}" ${off ? 'disabled' : ''}>${w}</button>`).join('');
const goOn = () => S.src == 'ship' ? 'Good. Now tap the ship. Its lamp turns on.' : 'Good. Now tap the switch.', START1 = () => S.src == 'ship' ? ['Switch on the lamp of the ship', 'Tap the ship.'] : ['Slide the switch to green', 'Tap the light. Its switch turns green.'];
function askCard() {
  if (!askFirst) return ''; const a = exp.ask, p = S.pred, card = w => `<div class="ask"><b>${a.q}</b>${w}</div>`;
  if (a.line) return card(p?.shown ? p.err <= 3 ? 'Very close! What rule did you use?' : `Your line was ${p.err}° away. Compare i and r.` : S.given != null || S.on ? '' : p?.ready ? goOn() : 'Drag the dotted line.');
  if (S.given != null && (S.on || all())) return card(`You said: ${a.options[S.given]}.${all() ? S.given == a.answer ? ' You were right! ✓' : ` Now you know: ${a.options[a.answer]}.` : ''}`);
  return S.on ? '' : card(options(a.options, S.given) + (S.given != null ? goOn() : ''));
}
function freshCard() { const f = exp.fresh, s = S.fresh; return `<h2>${exp.title}: a new case</h2><div class="ask"><b>${f.q}</b>${f.line ? s.shown ? `Your line was ${S.pred?.err ?? s.err}° away.` : S.pred?.ready ? goOn() : '' : options(f.options, s.given, s.shown) + (s.given != null && !s.shown ? goOn() : '')}</div>` + (s.shown ? `<p class="big ${s.ok ? 'yes' : ''}">${s.ok ? f.right : f.wrong}</p><button class="go" data-fresh="1">${s.ok ? 'Do it again' : 'Try once more'}</button><button class="go plain" data-again="1">Back to ${exp.title}</button>` : '') }
const HELP = '<button type="button" class="go plain" data-measure="1">How do I measure?</button>';
function rows() {
  const t = exp.table; if (t.free) { const next = [...Array(t.free).keys()].find(k => !S.rows[k]), box = (k, j) => `<input type="number" inputmode="numeric" name="${k}-${j}" aria-label="${'ir'[j]}, reading ${k + 1}">`; return `<form class="read" data-free="${next}"><p>${t.say}</p><table><tr><th>${t.head[0]}</th><th>${t.head[1]}</th></tr>${[...Array(t.free).keys()].map(k => `<tr class="${k == next ? 'next' : ''}">${[0, 1].map(j => `<td>${S.rows[k] ? `<b>${S.rows[k][j]}°</b>` : k == next ? box(k, j) : '<i class="box"></i>'}</td>`).join('')}</tr>`).join('')}</table>${next == null ? '' : '<button class="go">Check</button>'}${t.think ? `<p class="think">${t.think}</p>` : ''}${HELP}</form>` }
  const u = t.unit ?? '°', next = t.ask.find(v => S.rows[v] == null), cell = v => t.yes ? v == 'yes' ? 'Yes' : 'No' : v + u;
  return `<div class="read"><p>${t.say}</p><table><tr><th>${t.head[0]}</th><th>${t.head[1]}</th></tr>${t.given.map(([a, b]) => `<tr><td>${a}${u}</td><td>${cell(b)}</td></tr>`).join('')}${t.ask.map(v => `<tr class="${v == next ? 'next' : ''}"><td>${v}${u}</td><td>${S.rows[v] != null ? `<b>${cell(S.rows[v])}</b>` : v != next ? '' : t.yes ? '<button data-yes="yes">Yes</button><button data-yes="no">No</button>' : `<form data-row="${v}"><input name="${v}" type="number" inputmode="numeric" aria-label="Your reading for ${v}"><button>Check</button></form>`}</td></tr>`).join('')}</table>${exp.waves ? '' : HELP}</div>`;
}
function list() {
  let html;
  if (maze != null) { const m = MAZES[maze], g = !maze, best = g ? GRID.best[MIRRORS.to].n : m.best, mine = record[g ? MIRRORS.to : maze], ok = g ? MIRRORS.won : lit, left = [...'ABCDEFGH'].filter(k => record[k] == null), next = left.find(k => k > MIRRORS.to) || left[0]; html = `<div class="levels">${MAZES.map((_, k) => `<button data-level="${k}" aria-pressed="${k == maze}">${k + 1}${(k ? record[k] != null : !left.length) ? '<i>✓</i>' : ''}</button>`).join('')}</div><p class="k">Maze ${maze + 1} of ${MAZES.length}</p><h2>${g ? 'Hit target ' + MIRRORS.to : m.name}</h2>`
    + (g ? `<div class="chips">${[...'ABCDEFGH'].map(k => `<button data-target="${k}" aria-pressed="${k == MIRRORS.to}" class="${record[k] != null ? 'ok' : ''}">${k}</button>`).join('')}</div>` : '') + `<dl class="score"><div><dt>${g ? 'Clicks' : 'Pieces'} now</dt><dd>${g ? MIRRORS.clicks : pieces()}</dd></div><div><dt>Your best</dt><dd>${mine ?? '–'}</dd></div><div><dt>My best</dt><dd>${best}</dd></div></dl>`
    + (ok ? `<p class="big yes">${g ? 'You hit target ' + MIRRORS.to + '!' : 'The panel is working!'}</p>` + (g && next ? `<button class="go" data-target="${next}">Next target: ${next}</button>` : maze + 1 < MAZES.length ? `<button class="go" data-level="${maze + 1}">Next maze</button>` : '') : '')
    + (g ? '<p class="more">What moves?</p><p class="word"><b>The laser:</b> tap it to switch it on. Put it in any opening, 1 to 6</p><p class="word"><b>Blue base:</b> click, and the mirror turns</p><p class="word"><b>Grey base with screws:</b> fixed</p>' : '<p class="more">What moves?</p><p class="word"><b>The laser:</b> it only turns. Tap it to switch it on</p><p class="word"><b>From the tray:</b> take as many pieces as you like. Fewest wins!</p><p class="word"><b>With screws or clamps:</b> fixed</p>') + '<button class="go plain" data-help="1">Hint</button><button class="go plain" data-code="1">Answers (code needed)</button>' }
  else if (!exp) html = '<h2>You found</h2>' + [['mirror', 'Reflection', 'light turns back at a mirror'], ['in', 'Refraction', 'light bends in glass or water'], ['tir', 'Total internal reflection', 'no light leaves the glass'], ['rainbow', 'Dispersion', 'white light opens into colours']].map(([k, a, b]) => found.has(k) ? `<p class="word">✓ <b>${a}:</b> ${b}</p>` : '<p class="word hid">? still hidden</p>').join('');
  else if (S.fresh) html = freshCard();
  else { const open = !askFirst, plan = [START1(), ...exp.steps], good = k => k ? S.steps.has(k - 1) : S.on || S.steps.size > 0, now = plan.findIndex((_, k) => !good(k)), t = exp.table, N = plan.length + !!t, n = plan.filter((_, k) => good(k)).length + (t && rowsDone() ? 1 : 0);
    html = askCard() + (wait() && !S.on ? '' : `<p class="k">${n == N ? 'All steps done ✓' : `Step ${now < 0 ? N : now + 1} of ${N}`}</p><div class="bar"><i style="width:${n / N * 100}%"></i></div>` + (now < 0 ? '' : `<div class="now"><h2>${plan[now][0]}</h2><button data-hint="${now}">Hint</button></div>`) + (t && (now < 0 || open) ? `<h2>${t.title}</h2>` + rows() : ''))
      + (all() || open ? `<div class="idea"><p class="big">${exp.big}</p><h3>What?</h3><p>${exp.what}</p><h3>Why?</h3><p>${exp.why}</p><h3>How do we use it?</h3><p>${exp.how}</p></div><button class="go" data-fresh="1">One new case</button>` : '') + (wait() && !S.on ? '' : `<button class="more" data-every="1" aria-expanded="${every}">${every ? '▾ Hide the steps' : '▸ Show every step'}</button>${every ? `<ol>${[...plan, ...(t ? [[t.title]] : [])].map(([w], k) => `<li class="${(k < plan.length ? good(k) : rowsDone()) ? 'ok' : ''}">${w}</li>`).join('')}</ol>` : ''}`) }
  if (list.key != html) { const q = $('#list'), f = document.activeElement, keep = f && q.contains(f) && ['say', 'level', 'fresh', 'target', 'every', 'help'].map(k => f.dataset[k] && `[data-${k}="${f.dataset[k]}"]`).find(Boolean), typing = f?.matches?.('#list input') && f.name, was = f?.closest?.('#list form'); q.innerHTML = list.key = html; const I = [...document.querySelectorAll('#list input')]; for (const i of I) i.value = S.typed[i.name] ?? ''; if (was && I[0]) (I.find(i => i.name == typing) || I[0]).focus({ preventScroll: true }); if (keep) $(keep)?.focus({ preventScroll: true }) }
  document.querySelectorAll('#tabs button').forEach((b, k) => b.setAttribute('aria-pressed', k == page)); body.classList.toggle('learn', page == 1);
  $('#guess').textContent = 'Prediction: ' + (askFirst ? 'on' : 'off'); $('#guess').setAttribute('aria-pressed', askFirst); $('#angles').textContent = 'Angles: ' + (showA ? 'on' : 'off'); $('#angles').setAttribute('aria-pressed', showA);
  $('#nav').querySelectorAll('button').forEach(b => { const id = b.dataset.go; b.setAttribute('aria-current', id == (body.classList.contains('measure') ? 'measure' : maze != null ? 'maze' : exp?.id || '')); b.classList.toggle('done', finished.has(id)) }); { const n = $('#nav'), b = n.querySelector('[aria-current=true]'); if (list.tab != b) { list.tab = b; n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2 } }
  body.classList.toggle('maze', maze != null); body.classList.toggle('calm', !!exp && !exp.waves && !peek); $('#lamp').hidden = maze != null || !!exp && !exp.both; $('#light').hidden = maze != null; $('#peek').hidden = !exp || !!exp.waves || !!exp.src; $('#peek').textContent = peek ? 'Hide the wave' : 'Show the wave';
}
let peek = false; $('#peek').onclick = () => { peek = !peek; list(); draw() };
$('#list').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.measure) return how(true);
  if (d.say != null) { if (S.fresh) S.fresh.given = +d.say; else S.given = +d.say; done() } else if (d.hint != null) { tell([+d.hint ? exp.steps[d.hint - 1][1] : START1()[1], 'tip'], true) } else if (d.yes) reading(exp.table.ask.find(v => S.rows[v] == null), d.yes);
  else if (d.level != null) go('maze', +d.level); else if (d.help) tell(!maze ? [MIRRORS.hint(), 'tip'] : maze == 2 && (MAZE.odd = !MAZE.odd) ? MAZE.prism : MAZE.hint, true); else if (d.target) MIRRORS.reset(d.target); else if (d.code) { $('#answers').showModal(); $('#answers input')?.focus() } else if (d.every) { every = !every; list() } else if (d.fresh) { begin(true); tell(['No help this time. What do you think?', 'tip']); $('#scroll').scrollTop = 0; done() } else if (d.again) { begin(); tell(exp.hook); done() }
};
$('#list').addEventListener('submit', e => { e.preventDefault(); const f = e.target, v = [...f.querySelectorAll('input')].map(i => i.value === '' ? '' : +i.value); if (f.dataset.free) measured(+f.dataset.free, v); else reading(+f.dataset.row, v[0]) });
$('#list').addEventListener('input', e => { S.typed[e.target.name] = e.target.value });
$('#guess').onclick = () => { askFirst = !askFirst; store('ask', askFirst); if (!S.fresh) S.pred = exp?.ask.line && askFirst && !S.on ? { off: 0, ready: false } : null; done() };
$('#angles').onclick = () => { showA = !showA; store('angles', showA); done() };
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; page = +b.dataset.page; list(); $('#scroll').scrollTop = 0; tell(page ? ['Any time you are lost, open Learn.', 'show'] : hook()) };
const ALL8 = () => [...'ABCDEFGH'].every(k => record[k] != null);
MIRRORS.tell = good => { // after every click in maze 1
  if (good) { const k = MIRRORS.to, n = MIRRORS.clicks; const had = ALL8(); record[k] = Math.min(record[k] ?? 99, n); store('mazes', record); play('right'); if (!had && ALL8()) bravo('maze'); tell(ALL8() ? MAZE.every : n <= GRID.best[k].n ? MAZE.hitBest : MAZE.hit) } else if (S && maze === 0) play('knob'); if (S && maze === 0) list() };
// the answers. shortcut: the code only hides them on the screen; a student who reads the page's files can find it. Fine for class, not for a test
function still2(k) { const was = [S, maze], m = MAZES[k]; maze = k; S = null; size(); begin(); S.items.push(...m.answer.M.map(q => item('mirror', F.x + q.x, F.y + q.y, q.a))); light().a = m.answer.a; S.on = true; S.sel = 0; draw(); if (!lit) throw Error('wrong answer ' + k); const c = scene.cloneNode(true), box = `${f1(F.x - 20)} ${f1(F.y - 20)} ${FW + 40} ${FH + 40}`; c.removeAttribute('id'); c.setAttribute('viewBox', box); c.removeAttribute('style'); c.querySelectorAll('#shelf,#knobs').forEach(e => e.remove()); c.querySelectorAll('[tabindex]').forEach(e => ['tabindex', 'role', 'aria-label'].forEach(a => e.removeAttribute(a))); [S, maze] = [null, was[1]]; size(); S = was[0]; furnish(); draw(); return c }
$('#answers form').onsubmit = e => { e.preventDefault(); const ok = $('#answers input').value.trim().toLowerCase() == 'laser', q = $('#shown'); $('#no').textContent = ok ? '' : 'Not this code. Keep trying the maze!'; q.innerHTML = ''; if (!ok) return; const fig = (w, c) => { const f = document.createElement('figure'), t = document.createElement('figcaption'); t.textContent = w; f.append(t, c); return f };
  if (!maze) for (const k of 'ABCDEFGH') { const b = GRID.best[k]; q.append(fig(`${k}: opening ${b.col + 1}, ${b.n} click${b.n > 1 ? 's' : ''}`, MIRRORS.answer(k))) } else q.append(fig(`Maze ${maze + 1}: ${MAZES[maze].best} pieces`, still2(maze))); q.classList.toggle('one', !!maze) };
$('#answers .plain').onclick = () => $('#answers').close(); $('#answers').onclose = () => { $('#shown').innerHTML = ''; $('#answers input').value = ''; $('#no').textContent = '' };
$('#about').onclick = () => $('#model').showModal();

// ---- changes
function flick() {
  if (!S.on && wait() && !S.pred?.ready) { say('first', true); list(); const a = $('.ask'); if (a) { a.classList.remove('look'); void a.offsetWidth; a.classList.add('look'); a.scrollIntoView({ block: 'nearest' }) } play('wrong'); return draw() }
  remember(); const g = S.pred && !S.pred.shown && guessLine(beamNow()), err = g && Math.round(Math.abs(norm(g.a - g.h.went))); S.on = !S.on; play('lamp');
  if (S.on) {
    if (S.fresh && !S.fresh.shown) { const f = exp.fresh, s = S.fresh; s.shown = true; s.err = err; s.given ??= 0; s.ok = f.line ? err <= f.line : s.given == f.answer; tell(s.ok ? ['Excellent! You really understand it.', 'thumbs'] : ['Good try. Look at what the light does.', 'explain']) } else if (exp && !S.fresh && (S.given != null || S.pred?.ready)) guessed.add(exp.id);
    if (S.pred?.ready && g) { S.given = 0; S.pred = { shown: g, err } } else if (!S.pred?.shown) S.pred = null;
    if (S.src == 'laser' && !said.has('safety')) { said.add('safety'); $('#safe p').textContent = SAFETY; $('#safe').hidden = false }
  }
  done(); if (S.on && exp && !S.fresh && !S.steps.size) { tell(exp.now?.[0] == -1 ? exp.now[1] : SAY.on); follow() }
}
function changed() { if (S.pred?.shown) S.pred = null }
function turnTo(i, a, x = i.x, y = i.y) {
  a = norm(Math.round(a)); if (a == norm(i.a) || i.fix == 'all') return; const old = i.a; i.a = a;
  if (isP(i)) i.on = 0; else if (i.fix) { const P = RAYS.outline(i, S.src); for (const o of S.items) if (!o.fix && !isP(o) && o != i && RAYS.touch(P, RAYS.outline(o, S.src))) settle(o, o.x, o.y) } else if (!settle(i, x, y)) { i.a = old; return }
  if (a % 5 == 0) play('knob'); changed();
}
function add(k, x, y) {
  if (S.fresh) return null; const angle = { half: 90, half0: -90, p180: -90, p360: -90 }[k] || 0, one = exp && (exp.swap?.includes(k) ? exp.swap : PROT.includes(k) && PROT);
  if (one) { remember(); const old = S.items.find(i => one.includes(i.k)); if (old) S.items.splice(S.items.indexOf(old), 1); // in a topic: one glass thing in its fixed place, and one protractor
    if (one == exp.swap) { S.items.forEach(p => { if (old && p.on == old.id) p.on = 0 }); if (old?.k == k && exp.waves) { S.sel = 0; changed(); return null } const [dx, dy, a] = exp.spot || [0, 0, 0], i = { ...item(k, old?.x ?? W / 2 + dx, old?.y ?? TRAY / 2 + 20 + dy, old?.a ?? a), fix: 'place' }; S.items.push(i); S.sel = i.id; changed(); return i } }
  else { if (S.items.filter(i => i.k == k && !i.fix).length >= 6) { say('full', true); return null } remember() }
  const i = item(k, x, y, angle); S.items.push(i); S.sel = i.id; changed(); return i;
}
const offLine = i => { const l = light(), c = Math.cos(rad(l.a)), s = Math.sin(rad(l.a)), x = i.x - l.x, y = i.y - l.y; return { along: x * c + y * s, off: y * c - x * s } };
function drop(i) { // near the torch light, the card with the slit goes to the middle of it; in a topic the prism too
  if (isP(i)) { if (!i.on) hold(i, beamNow().hits); return } if (S.src != 'torch' || i.k != 'slit' && !exp?.spots?.[i.k]) return; const l = light(), { along, off } = offLine(i); if (along < 120 || Math.abs(off) > 75) return; if (i.k == 'slit') i.a = l.a; settle(i, ...at(l.x, l.y, l.a, along));
}
function putAway(i) { if (i.k == 'light' || i.fix || !S.items.includes(i)) return; S.items.splice(S.items.indexOf(i), 1); S.items.forEach(p => { if (p.on == i.id) p.on = 0 }); if (S.sel == i.id) S.sel = 0; changed() }

// ---- finger and mouse
let drag = null;
const point = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(scene.getScreenCTM().inverse()); return [p.x, p.y] }, dir = (o, x, y) => deg(Math.atan2(y - o.y, x - o.x));
scene.addEventListener('pointerdown', e => {
  if (drag || e.button) return; const [x, y] = point(e), k = e.target.closest('.knob'), n = e.target.closest('.item'), p = e.target.closest('.pick');
  if (k == guess) drag = { guess: true };
  else if (k) { const i = byId(S.sel); drag = { turn: i, a: i.a, from: dir(i, x, y), x: i.x, y: i.y, fresh: true } }
  else if (n) { const i = byId(+n.dataset.id); if (i.fix == 'all') { if (i.k == 'light') flick(); return e.preventDefault() } S.sel = i.id; if (i.fix) drag = { turn: i, a: i.a, from: dir(i, x, y), x: i.x, y: i.y, fresh: true, far: Math.hypot(x - i.x, y - i.y), sx: x, sy: y }; else drag = { item: i, dx: x - i.x, dy: y - i.y, x, y, tap: true } }
  else if (p) { const i = add(p.dataset.k, x, y); if (!i || i.fix) { e.preventDefault(); return done() } drag = { item: i, dx: 0, dy: 0, x, y, tap: true, made: true } }
  else { S.sel = 0; return done() }
  e.preventDefault(); drag.id = e.pointerId; scene.setPointerCapture(e.pointerId); draw(); (k || nodes.get((drag.item || drag.turn).id)).focus({ preventScroll: true });
});
scene.addEventListener('pointermove', e => {
  if (!drag || drag.id != e.pointerId) return; const [x, y] = point(e);
  if (drag.guess) { const h = beam.hits[0]; if (Math.hypot(x - h.x, y - h.y) > 14) { S.pred.off = Math.round(norm(dir(h, x, y) - h.n)); S.pred.ready = true } }
  else if (drag.turn) { if (drag.fresh && Math.hypot(x - drag.sx, y - drag.sy) < 6) return; if (drag.far < 14) { drag.from = dir(drag.turn, x, y); drag.far = Math.hypot(x - drag.x, y - drag.y); return } if (drag.fresh) { remember(); drag.fresh = false } turnTo(drag.turn, drag.a + norm(dir({ x: drag.x, y: drag.y }, x, y) - drag.from), drag.x, drag.y) }
  else { const i = drag.item; if (drag.tap) { if (Math.hypot(x - drag.x, y - drag.y) < 6) return; drag.tap = false; if (!drag.made) remember() } if (isP(i)) i.on = 0; settle(i, x - drag.dx, y - drag.dy); changed() }
  later();
});
const up = e => {
  if (!drag || drag.id != e.pointerId) return; const { item: i, tap, made, turn, fresh, sx } = drag; drag = null; if (turn?.k == 'light' && fresh && sx != null) return flick(); // a tap on a light that only turns
  if (i && tap) { if (made) { place(i); play('put') } else if (i.k == 'light') return flick(); else if (isP(i)) { i.big = !i.big; play('tap') } }
  else if (i && !onBench(i)) { putAway(i); play('tap') } else if (i) { drop(i); play('put') }
  done();
};
scene.addEventListener('pointerup', up); scene.addEventListener('pointercancel', up);
const place = i => { if (isP(i)) { const H = beamNow().hits, h = exp && (H.find(h => h.item.k == 'half' && !h.surface.c) || H[0]) || H.find(h => !S.items.some(p => p != i && p.on && Math.hypot(p.x - h.x, p.y - h.y) < 3)); if (h) { [i.x, i.y] = [h.x, h.y]; return drop(i) } } const q = exp?.spots?.[i.k]; if (q) { settle(i, W / 2 + q[0], TRAY / 2 + 20 + q[1]); return drop(i) } settle(i, W * .62, TRAY * .55) }; // a tap on the tray

// ---- keyboard: arrows move, Shift and arrows turn, Enter works the switch, Delete puts away
scene.addEventListener('focusin', e => { const n = e.target.closest('.item'); if (n && !drag && S.sel != +n.dataset.id) { if (byId(+n.dataset.id).fix != 'all') S.sel = +n.dataset.id; draw() } });
scene.addEventListener('keydown', e => {
  const n = e.target.closest('.item'), k = e.target.closest('.knob'), p = e.target.closest('.pick'), go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], hit = e.key == 'Enter' || e.key == ' '; if (!(go || hit || e.key == 'Delete' || e.key == 'Backspace') || !(n || k || p)) return; e.preventDefault();
  if (p) { if (hit) { const i = add(p.dataset.k, W * .62, TRAY * .55); if (i && !i.fix) place(i); done(); if (i) nodes.get(i.id).focus() } return }
  if (k == guess) { if (go) { S.pred.off = norm(S.pred.off + go[0] + go[1]); S.pred.ready = true; draw() } return }
  const i = n ? byId(+n.dataset.id) : byId(S.sel); if (!i) return; if (i.fix == 'all') { if (hit && i.k == 'light') flick(); return }
  if (go) { if (k || e.shiftKey || i.fix) { remember('t' + i.id); turnTo(i, i.a + go[0] + go[1]) } else { remember('m' + i.id); if (isP(i)) i.on = 0; settle(i, i.x + go[0] * 10, Math.min(TRAY - 48, i.y + go[1] * 10)); changed() } done() }
  else if (hit) { if (i.k == 'light') flick(); else if (isP(i)) { i.big = !i.big; done() } }
  else if (i.k != 'light') { remember(); putAway(i); done() }
});

// ---- buttons
for (const [id, by] of [['less', -1], ['more', 1]]) { const b = $('#' + id); let t; const go = () => { const i = byId(S.sel); if (i) { remember('t' + i.id); turnTo(i, i.a + by); draw() } }, stop = () => { if (t) { clearTimeout(t); clearInterval(t); t = 0; done() } };
  b.onpointerdown = e => { if (e.button) return; go(); t = setTimeout(() => t = setInterval(go, 60), 400) }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (!e.detail) { go(); done() } } }
$('#away').onclick = () => { const i = byId(S.sel); if (i && i.k != 'light') { remember(); putAway(i); done() } };
$('#src').onclick = e => { const s = e.target.dataset.src; if (!s || s == S.src) return; remember(); S.src = s; settle(light(), light().x, light().y); changed(); done() };
$('#nm').oninput = e => { remember('nm'); tune(+e.target.value) }; $('#nm').onchange = () => done();
$('#white').onclick = () => { remember(); S.white = !S.white; done() };
{ const w = $('#wave'), spot = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(w.getScreenCTM().inverse()); return [p.x, p.y] }; let id = null; // the dot on the wave
  const move = e => { const [x, y] = spot(e); tune(white() ? null : x / 1.25 * 10, (MID - y - 6) / 32) };
  w.onpointerdown = e => { const [x, y] = spot(e), l = (white() ? 660 : S.nm) / 10; if (e.button || Math.hypot(x - l * 1.25, y - MID + tall()) > 30) return; remember(); id = e.pointerId; w.setPointerCapture(id); $('#dot').focus({ preventScroll: true }); e.preventDefault() };
  w.onpointermove = e => { if (e.pointerId === id) move(e) }; w.onpointerup = w.onpointercancel = e => { if (e.pointerId === id) { id = null; done() } };
  $('#dot').onkeydown = e => { const g = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!g) return; e.preventDefault(); remember('dot'); tune(g[0] && !white() ? S.nm + g[0] : null, g[1] ? S.amp + g[1] : null); done() } }
$('#bravo').onclick = bye;
$('#undo').onclick = () => { const u = S.undo.pop(); if (!u) return; last = {}; Object.assign(S, JSON.parse(u)); if (S.pred?.shown) S.pred = null; done() };
$('#again').onclick = () => { begin(!!S.fresh); if (!S.fresh) tell(hook()); done() };
$('#safe button').onclick = () => $('#safe').hidden = true;
$('#mute').onclick = () => { muted = !muted; $('#mute').setAttribute('aria-pressed', muted); $('#mute').textContent = muted ? 'Unmute Mr. Aruvi' : 'Mute Mr. Aruvi'; body.classList.toggle('quiet', muted); if (tale != null) story(tale); if (muted) { bye(); $('#him').hidden = true; $('#safe img').hidden = true } else { $('#safe img').hidden = false; say('back') } };
$('#sound').onclick = () => { sound = !sound; $('#sound').setAttribute('aria-pressed', sound); play('tap') };
$('#bar').onclick = () => { body.classList.add('slim'); size() }; $('#unbar').onclick = () => { body.classList.remove('slim'); size() };
$('#side').onclick = () => { const w = body.classList.toggle('wide'); $('#side').setAttribute('aria-label', w ? 'Show the right side' : 'Hide the right side'); size() };
$('#turn-art').innerHTML = ART.turn; $('#stay').onclick = () => { body.classList.add('stay'); size() }; $('#full').onclick = async () => { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape') } catch { $('#full').hidden = true } }; // a phone that cannot turn its screen by itself: the student turns it
document.addEventListener('click', e => { if (e.target.closest('button:not(#sound,#less,#more)')) play('tap') });
function size() { // the drawing takes the whole space
  const w = $('#room').clientWidth || 1, h = $('#room').clientHeight || 1, was = { W, TRAY, ...F }, m = maze != null, z = m ? 1.6 : 1, u = m ? Math.max((FW + 60) / w, (FH + 60 + 146 * z) / Math.max(80, h - 52)) : Math.max(1040 / w, 600 / h), top = 52 * u + 16; Z = z; W = w * u; H = h * u; TRAY = H - 146 * Z; F = { x: (W - FW) / 2, y: top + Math.max(0, (TRAY - 24 - top - FH) / 2) }; // u: drawing units in one pixel; the buttons at the top never cover the maze
  if (maze === 0) MIRRORS.size(w, h); bubble();
  scene.setAttribute('viewBox', `0 0 ${f1(W)} ${f1(H)}`); scene.style.setProperty('--f', clamp(15 * W / w, 18, m ? 60 : 27) + 'px');
  if (S) { furnish(); const [dx, dy] = maze != null ? [F.x - was.x, F.y - was.y] : [(W - was.W) / 2, (TRAY - was.TRAY) / 2]; for (const i of S.items) { i.x += dx; i.y += dy } for (const i of S.items) if (!isP(i)) settle(i, i.x, i.y); draw() }
}
addEventListener('resize', size);
addEventListener('keydown', e => { if (e.key == 'Escape') endStory() });
go('');
