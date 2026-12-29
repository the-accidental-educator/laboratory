// The section "How to measure": right and wrong ways to use a protractor, then a task. Every picture is made with the lab's own light rules and protractors, so the numbers are what the scale really shows.
const MEASURE = (() => {
  const { K, at, norm, rad, deg } = RAYS, f = v => +v.toFixed(1), Y = '#FFD54A', R0 = 150 * .95, near = [0, 0];
  // FACE: the middle of the side that the light meets, and where that side looks. half: the light starts inside and meets the flat side
  const FACE = { mirror: [0, -34, -90], water: [0, -190, -90], block: [0, -150, -90], half: [0, 0, 0], prism: [90, -52, -30] };
  // m: how far the mirror (or water) is turned; i: angle of the light; kind of protractor; off: its middle is moved; turn: it is turned away from the normal; ray: which light is read, in or out; outer: read on the outer row
  function work({ thing = 'mirror', m = 0, i, kind = 'half', off = near, turn = 0, ray = 'out', outer }) {
    const n = -90 + m, [u, v, side] = FACE[thing], turned = n - side, c = Math.cos(rad(turned)) * K, z = Math.sin(rad(turned)) * K, x = v * z - u * c, y = -u * z - v * c, item = { id: 1, k: thing, x, y, a: turned }, from = thing == 'half' ? n + 180 + i : n - i, t = RAYS.trace(...at(0, 0, from, 260), from + 180, RAYS.surfaces(item), w => RAYS.n(550, w)), h = t.hits[thing == 'half' ? 1 : 0], pts = [...t.pts]; pts.push(at(...pts.at(-1), t.hits.at(-1).went, 300));
    const line = ray == 'in' ? h.came : h.went, d = [Math.cos(rad(line)), Math.sin(rad(line))], b = off[0] * d[0] + off[1] * d[1], s = b + Math.sqrt(b * b - off[0] ** 2 - off[1] ** 2 + (R0 - 14) ** 2), p = [d[0] * s, d[1] * s]; // where the light crosses the scale
    const a = norm(deg(Math.atan2(p[1] - off[1], p[0] - off[0])) - n - turn), reads = outer ? (a + 360) % 360 : kind == 'p180' ? 90 - a : Math.abs(a) > 90 ? 180 - Math.abs(a) : Math.abs(a);
    return { n, item, pts, h, p, kind: h.kind, reads: Math.round(reads), truth: Math.round(ray == 'in' ? h.i : h.o) };
  }
  let ids = 0;
  function pic(q) {
    const w = work(q), { thing = 'mirror', m = 0, kind = 'half', off = near, turn = 0, outer } = q, id = 'lens' + ids++, right = w.p[0] > 0, L = [right ? 158 : -158, w.p[1] > 40 ? 110 : -122], Z = 2.5, look = kind == 'p360' ? at(...off, deg(Math.atan2(w.p[1] - off[1], w.p[0] - off[0])), outer ? 117 : 98) : w.p;
    const body = `<g transform="translate(${f(w.item.x)} ${f(w.item.y)}) scale(${K})">${thing == 'mirror' ? OBJ.twoSided(m) : OBJ.clear(RAYS.SHAPE[thing].map(([u, v]) => { const a = w.item.a, [x, y] = at(0, 0, a, u); return [x - v * Math.sin(rad(a)), y + v * Math.cos(rad(a))] }), thing == 'water')}</g>`;
    const all = body + OBJ.prot(...off, w.n + turn, .95, kind) + `<path d="${OBJ.path([at(0, 0, w.n, 185), at(0, 0, w.n + 180, thing == 'mirror' ? 30 : 160)])}" stroke="#8FF0C0" stroke-width="3" stroke-dasharray="9 8"/>` + OBJ.beam(w.pts, '#FF3B4E', '#FFE3E6', .7) + (thing == 'prism' ? `<path d="M0 0L${f(w.p[0] * 1.12)} ${f(w.p[1] * 1.12)}" stroke="#fff" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M0 0L${f(w.p[0] * 1.12)} ${f(w.p[1] * 1.12)}" stroke="#10161C" stroke-width="1.200"/>` : '');
    return `<svg viewBox="${thing == 'mirror' ? '-230 -200 460 262' : '-333 -200 667 380'}" class="dia2" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="${L[0]}" cy="${L[1]}" r="62"/></clipPath></defs>${all}<circle r="9" fill="none" stroke="${Y}" stroke-width="3.500"/>`
      + `<path d="M${f(w.p[0])} ${f(w.p[1])}L${L}" stroke="#fff" stroke-width="2.500" opacity=".8"/><circle cx="${f(look[0])}" cy="${f(look[1])}" r="15" fill="none" stroke="#fff" stroke-width="2.500"/><circle cx="${L[0]}" cy="${L[1]}" r="66" fill="#fff"/><g clip-path="url(#${id})"><rect x="${L[0] - 62}" y="${L[1] - 62}" width="124" height="124" fill="#2E241F"/><g transform="translate(${f(L[0] - look[0] * Z)} ${f(L[1] - look[1] * Z)}) scale(${Z})">${all}</g></g></svg>`;
  }
  const C = q => ({ ...q, ...(({ reads, truth }) => ({ reads, truth }))(work(q)) });
  const RIGHT = [
    [{ i: 35, ray: 'in' }, 'Find the point', 'Middle of the protractor on the point where the light hits. 0 on the green line.'],
    [{ i: 35 }, 'Read the other side', 'Do not move it. Read from 0 to the light going out.'],
    [{ m: 24, i: 45, ray: 'in' }, 'The mirror turned?', 'The green line turned too. So turn the protractor. 0 is on the green line again.'],
    [{ thing: 'water', i: 50, kind: 'p360' }, 'Light in water or glass', 'The full circle shows both: i in the air above, r in the water below.']
  ].map(([q, h, w]) => [C(q), h, w]);
  // one example for every thing on the tray that bends or turns light
  const EACH = [
    [{ i: 40 }, 'Mirror', ['Middle on the point where the light hits the mirror.', '0 on the green line.', 'Read i on one side and r on the other. They are equal.']],
    [{ thing: 'block', i: 50, kind: 'p360' }, 'Glass block', ['Middle on the point where the light goes in.', '0 on the green line, at the top and at the bottom.', 'Read i in the air above, and r in the glass below. r is smaller.']],
    [{ thing: 'half', i: 30, kind: 'p360' }, 'Half-round block: light comes out', ['Middle in the middle of the flat side.', '0 on the green line.', 'Read i in the glass below, and r in the air above. r is bigger.']],
    [{ thing: 'half', i: 50, kind: 'p360' }, 'Half-round block: light is trapped', ['The glass is turned more. Keep the middle on the same point, and 0 on the green line.', 'No light in the air above? Then all of it reflects inside.', 'Read i and r below, in the glass. They are equal, like at a mirror.']],
    [{ thing: 'prism', i: 45, kind: 'p360' }, 'Prism', ['Middle on the point where the light goes in.', 'The green line is at 90° to that side, not straight up. Turn the protractor to it.', 'Read i in the air. The prism is small, so put a ruler on the light inside it (thin black line) and read r there.'], { m: -30 }],
    [{ thing: 'water', i: 60, kind: 'p360' }, 'Water', ['Middle on the point where the light goes in.', '0 on the green line.', 'Read i in the air above, and r in the water below. Water bends light less than glass.']]
  ].map(([q, h, L, more]) => [C({ ...q, ...more }), h, L]);
  const WRONG = [
    [{ i: 35, ray: 'in', off: [34, 0] }, 'Middle in the wrong place', 'It is not on the point where the light hits.'],
    [{ i: 35, kind: 'p180' }, 'Counted from the mirror', 'Always start from the green line, never from the mirror.'],
    [{ m: 24, i: 45, turn: -24, ray: 'in' }, 'The protractor stayed behind', 'The mirror moved. The protractor did not. Now 0 is not on the green line.'],
    [{ i: 35, ray: 'in', kind: 'p360', outer: true }, 'Read the outer row', 'The outer row goes all round to 360. For i and r read the inner row, 0 to 90.']
  ].map(([q, h, w]) => [C(q), h, w]);
  const TASK = [
    [{ i: 55, off: [0, -32], ray: 'in' }, 0, 'The middle is above the point where the light hits.'],
    [{ m: -20, i: 25 }, 1, 'The middle is on the point, and 0 is on the green line.'],
    [{ i: 25, kind: 'p180' }, 0, 'They counted from the mirror. Count from the green line.'],
    [{ thing: 'water', m: 12, i: 34, kind: 'p360' }, 1, 'Middle on the point, and the inner row.'],
    [{ m: -18, i: 40, turn: 18 }, 0, 'The mirror turned, but the protractor stayed. 0 is not on the green line.'],
    [{ i: 65, ray: 'in' }, 1, 'The middle and the 0 are both in the right place.']
  ].map(([q, ok, why]) => [C(q), ok, why]);
  const name = q => q.ray == 'in' ? 'i' : 'r', said = Array(TASK.length).fill(null);
  const picture = (q, key, h) => `<button class="see" data-see="${key}" aria-label="Bigger picture: ${h}">${pic(q)}<span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg></span></button>`;
  const words = ([q, h, w], ok) => `<h3><i>${ok ? '✓' : '✗'}</i>${h}</h3>` + (Array.isArray(w) ? w.map((t, k) => `<p class="step"><i>${k + 1}</i><span>${t}</span></p>`).join('') + `<p class="num">i = ${work({ ...q, ray: 'in' }).truth}°, r = ${q.truth}°</p>` : `<p>${w}</p><p class="num">${ok ? `${name(q)} = ${q.reads}°` : `They read ${q.reads}°. True: ${name(q)} = ${q.truth}°`}</p>`);
  const card = (c, k, ok, set) => `<article class="${ok ? 'good' : 'bad'}">${picture(c[0], set + k, c[1])}${words(c, ok)}</article>`;
  const quiz = ([q, ok, why], k) => { const s = said[k]; return `<article class="${s == null ? '' : s == ok ? 'good' : 'bad'}">${picture(q, 'T' + k, 'question ' + (k + 1))}<h3>${k + 1}. “${name(q)} is ${q.reads}°.” Is this right or wrong?</h3><div class="two">${[['Right', 1], ['Wrong', 0]].map(([t, v]) => `<button data-q="${k}" data-v="${v}" aria-pressed="${s == v}" ${s == null ? '' : 'disabled'}>${t}</button>`).join('')}</div>${s == null ? '' : `<p class="num">${s == ok ? 'Yes!' : 'Look again.'} It is ${ok ? 'right' : 'wrong'}. ${why}${ok ? '' : ` True: ${name(q)} = ${q.truth}°.`}</p>`}</article>` };
  const box = document.querySelector('#measure'), M = { tell: null, zoom: null, RIGHT, EACH, WRONG, TASK, said, score: () => said.filter((s, k) => s == TASK[k][1]).length, left: () => said.filter(s => s == null).length,
    draw() { box.innerHTML ||= `<h2>1. Right: do it like this</h2><div class="cards">${RIGHT.map((c, k) => card(c, k, true, 'R')).join('')}</div><h2>2. One example for each thing</h2><div class="cards">${EACH.map((c, k) => card(c, k, true, 'E')).join('')}</div><h2>3. Wrong: look for the mistake</h2><div class="cards">${WRONG.map((c, k) => card(c, k, false, 'W')).join('')}</div><h2>4. Your turn: right or wrong?</h2><div class="cards" id="quiz"></div>`; const q = box.querySelector('#quiz'); TASK.forEach((c, k) => { const h = quiz(c, k), old = q.children[k]; if (old?.key != h) { const d = document.createElement('div'); d.innerHTML = h; const n = d.firstChild; n.key = h; old ? old.replaceWith(n) : q.append(n) } }) },
    again() { said.fill(null); M.draw(); box.querySelector('#quiz').scrollIntoView({ block: 'nearest' }) } };
  box.onclick = e => { const see = e.target.closest('[data-see]')?.dataset.see; if (see) { const c = { R: RIGHT, E: EACH, W: WRONG, T: TASK }[see[0]][see[1]]; return M.zoom(pic(c[0]) + `<div class="text">${see[0] == 'T' ? `<h3>“${name(c[0])} is ${c[0].reads}°.” Is this right or wrong?</h3>` : words(c, see[0] != 'W')}</div>`) } const b = e.target.closest('[data-q]'); if (!b || said[b.dataset.q] != null) return; const k = +b.dataset.q; said[k] = +b.dataset.v; M.draw(); box.querySelectorAll('#quiz article')[k + 1]?.querySelector('button')?.focus({ preventScroll: true }); M.tell(said[k] == TASK[k][1]) };
  return M;
})();
