// Optics equipment in the Bunsen burner's style (EQUIPMENT.md 1 and 2): no outlines, 3 to 5 hard-edged tones per material, light from the top left.
// 40 units = 1 cm. Seen from straight above, with the near sides folded down below each thing, so every angle on the table is true.
// Sizes: mirror block 7.5 x 2 cm (eiscolabs.com/products/ph0515b), laser box 11 x 6 cm (pasco.com/product/SE-8506), ray box 15 x 9.5 cm
// (arborsci.com/products/light-box-optical-set-2-0), all read 27 Dec 2026. Ray table 12 cm: size not found, a guess; its look is pasco.com/product/OS-8465.
// Solar panel: the look of vernier.com/product/kidwind-2v-400ma-solar-panel (that one is 12 x 6.2 cm); drawn 8 cm long so that the levels stay as hard as they were.
// Periscope: the look of arborsci.com/products/periscope (50 x 5 cm), drawn shorter and cut open.
const TONE = { // highlight, light, main, shadow, deep shadow
  blue: ['#E4F0FF', '#6BA4F2', '#2F73D6', '#2059B4', '#17458F'], steel: ['#F7FBFD', '#DCE7EC', '#B4C4CE', '#7D95A4', '#587182'],
  brass: ['#FFE9AE', '#E0AE48', '#D39E37', '#C8932F', '#8A5A1C'], black: ['#B9C8D4', '#556473', '#2B3540', '#161D25', '#10161C'],
  ceramic: ['#F8F5EE', '#F8F5EE', '#E9E3D6', '#CFC6B5', '#B5AB99'], glass: ['#FFFFFF', '#E9F5F9', '#C9DFE8', '#7FA8BA', '#5F8A9E'],
  hose: ['#FFC9A8', '#F58A5C', '#E2603A', '#B03F24', '#8E2F1A'], wood: ['#F6D9A8', '#E2B26E', '#C98E4B', '#A66F33', '#7E5222']
};
const EQ = (() => {
  const rad = a => a * Math.PI / 180, f = n => +n.toFixed(1), spin = ([x, y], a) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
  const poly = (p, c, more = '') => `<path d="M${p.map(q => q.map(f).join(' ')).join('L')}Z" fill="${c}" ${more}/>`, rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const circle = (x, y, r, c, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" ${more}/>`, ring = n => Array.from({ length: n }, (_, i) => i * 360 / n);
  // which tone a side gets: 1 faces the light (top left), 4 is turned away
  const tone = n => { const l = Math.cos(rad(n + 135)); return l > .45 ? 1 : l > -.2 ? 2 : l > -.8 ? 3 : 4 };
  // the near sides of a block with this outline (clockwise), h deep; paint(side number, corners, tone) may draw a side itself
  const sides = (p, h, T, paint) => p.map((q, i) => { const r = p[(i + 1) % p.length], n = Math.atan2(q[0] - r[0], r[1] - q[1]) * 180 / Math.PI, out = Math.atan2(-(r[0] - q[0]), r[1] - q[1]) * 180 / Math.PI;
    if (r[0] - q[0] > -.01) return ''; const c = [q, r, [r[0], r[1] + h], [q[0], q[1] + h]], t = tone(out);
    return paint && paint(i, c, t) || poly(c, T[t]) + poly([c[0], c[1], [r[0], r[1] + h * .12], [q[0], q[1] + h * .12]], T[t - 1]) }).join('');
  const hull = p => { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = q => { const o = []; for (const c of q) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (c[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (c[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(c) } return o.slice(0, -1) }; return [...half(p), ...half([...p].reverse())] };
  const shadow = (p, h, d, more) => poly(hull([...p.map(([x, y]) => [x, y + h]), ...p.map(([x, y]) => [x + d, y + h + d * .45])]), 'var(--shadow,#22384A)', more);
  const mix = (q, r, k) => [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k];

  function table(a, plain) { // a: the way the normal points; plain: without numbers and the finest marks, for small sizes
    const R = 240, B = TONE.black, C = TONE.ceramic, at = (d, r) => spin([r, 0], a + d), id = 'rt' + Math.round(a + 360);
    const grips = ring(48).map(d => { const n = a + d, [x, y] = spin([R - 9, 0], n), t = tone(n); return `<path d="M-9 -6H9V6H-9Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(n)})" fill="${B[t]}"/>` }).join('');
    const side = ring(48).map(d => { const n = a + d; if (Math.sin(rad(n)) < .04) return ''; const [x, y] = spin([R, 0], n), w = 7 * Math.sin(rad(n)); return `<path d="M${f(x - w)} ${f(y)}h${f(2 * w)}v26h${f(-2 * w)}Z" fill="${tone(n) < 3 ? B[1] : B[3]}"/>` }).join('');
    const scale = Array.from({ length: 37 }, (_, i) => (i - 18) * 5).filter(d => !plain || d % 10 == 0).map(d => { const [p, q] = [at(d, 208), at(d, d % 10 ? 196 : d % 30 ? 188 : 178)]; return `<path d="M${p.map(f).join(' ')}L${q.map(f).join(' ')}" stroke="${B[2]}" stroke-width="${d % 30 ? 2.5 : 5}"/>` }).join('');
    const nums = (plain ? [] : [-60, -30, 0, 30, 60]).map(d => { const [x, y] = at(d, 154); return `<text x="${f(x)}" y="${f(y + 9)}" font-family="system-ui" font-size="27" font-weight="700" text-anchor="middle" fill="${B[2]}">${Math.abs(d)}</text>` }).join('');
    const [kx, ky] = at(180, R + 6), K = TONE.brass;
    return `<ellipse cx="26" cy="42" rx="250" ry="240" fill="var(--shadow,#22384A)" opacity=".5" filter="url(#eq-soft)"/>`
      + `<path d="M${-R} 0A${R} ${R} 0 0 0 ${R} 0V26A${R} ${R} 0 0 1 ${-R} 26Z" fill="${B[2]}"/><path d="M60 ${f(Math.sqrt(R * R - 3600))}A${R} ${R} 0 0 0 ${R} 0V26A${R} ${R} 0 0 1 60 ${f(26 + Math.sqrt(R * R - 3600))}Z" fill="${B[4]}"/>${side}`
      // brass pin at the back: the part you hold to turn it
      + `<g transform="translate(${f(kx)} ${f(ky)})"><ellipse cx="5" cy="14" rx="29" ry="27" fill="${B[4]}" opacity=".45"/>${circle(0, 8, 26, K[4])}${circle(0, 0, 26, K[2])}<path d="M-26 0A26 26 0 0 1 18 -18.800L-18 18.800A26 26 0 0 1 -26 0Z" fill="${K[1]}"/><path d="M-19 -3A19 19 0 0 1 2 -19L-2 -12A12 12 0 0 0 -12 -1Z" fill="${K[0]}"/>${circle(0, 0, 8, K[4])}${circle(0, 1.5, 6.5, K[3])}</g>`
      + circle(0, 0, R, B[2]) + grips + circle(0, 0, R - 20, B[4]) + circle(0, 0, R - 23, C[2])
      + `<clipPath id="${id}"><circle r="${R - 23}"/></clipPath><g clip-path="url(#${id})"><path d="M-260 -60L60 -260H-260Z" fill="${C[1]}"/><path d="M-260 60L140 -260H100L-260 20Z" fill="${C[1]}"/><path d="M260 60L20 260H260Z" fill="${C[3]}"/></g>`
      + circle(0, 0, 166, 'none', `stroke="${C[4]}" stroke-width="2.500"`) + scale + nums
      + `<path d="M0 0L${at(0, 122).map(f).join(' ')}" stroke="${TONE.hose[2]}" stroke-width="4" stroke-dasharray="14 9"/>`;
  }
  function mirror(a, onTable = true, plain = false) {
    const h = 58, B = TONE.black, G = TONE.glass, block = rect(-80, -150, 68, 300).map(p => spin(p, a)), glass = rect(-12, -150, 12, 300).map(p => spin(p, a)), all = rect(-80, -150, 80, 300).map(p => spin(p, a));
    // the shiny face, seen when it is turned towards us: hard slanting bands
    const face = (i, c, t) => { if (i != 1) return ''; const [q, r, r2, q2] = c, band = (k0, k1, col, s = .06) => poly([mix(q, r, k0 + s), mix(q, r, k1 + s), mix(q2, r2, k1), mix(q2, r2, k0)], col);
      return poly(c, G[2]) + band(0, .1, G[3], .04) + band(.2, .42, '#A9DDF5') + band(.47, .53, G[0]) + band(.72, .8, G[1]) + band(.88, .95, G[3], .04) + poly([mix(q2, q, .1), mix(r2, r, .1), r2, q2], G[4]) };
    return (onTable ? table(a, plain) + shadow(all, h, 46, 'opacity=".42"') : shadow(all, h, 46, 'opacity=".5" filter="url(#eq-soft)"'))
      + sides(block, h, B) + sides(glass, h, G, face)
      + poly(block, B[2]) + `<g transform="rotate(${a})">${poly([[-80, -150], [-12, -150], [-12, -60], [-80, 10]], B[1])}${poly([[-80, 30], [-12, -40], [-12, -22], [-80, 48]], B[1])}${poly([[-74, -144], [-66, -144], [-66, -40], [-74, -32]], B[0])}</g>`
      + (onTable ? '' : `<g transform="translate(${spin([-46, 0], a).map(f)})">${circle(3, 7, 25, B[4])}${circle(0, 0, 25, TONE.brass[2])}<path d="M-25 0A25 25 0 0 1 17 -18L-17 18A25 25 0 0 1 -25 0Z" fill="${TONE.brass[1]}"/>${circle(-9, -10, 5, TONE.brass[0])}</g>`) + poly(glass, G[2]) + `<g transform="rotate(${a})">${poly(rect(-12, -150, 5, 300), G[4])}${poly(rect(-4, -150, 4, 300), G[0])}</g>`;
  }
  // a box with cut corners: outline with the front at x = 0
  const cut = (w, d, c = 26) => [[-w + c, -d / 2], [-c, -d / 2], [0, -d / 2 + c], [0, d / 2 - c], [-c, d / 2], [-w + c, d / 2], [-w, d / 2 - c], [-w, -d / 2 + c]];
  const inset = (p, w, d, k) => p.map(([x, y]) => [-w / 2 + (x + w / 2) * (1 - 2 * k / w), y * (1 - 2 * k / d)]);
  let ids = 0;
  // lid: a light rim along the edges that face the light, a flat top with one slanting shine
  function lid(a, w, d, T, deco) {
    const p = cut(w, d), q = inset(p, w, d, 11), id = 'lid' + ids++, rim = p.map((c, i) => { const e = p[(i + 1) % 8], n = Math.atan2(-(e[0] - c[0]), e[1] - c[1]) * 180 / Math.PI + a; return poly([c, e, q[(i + 1) % 8], q[i]], T[tone(n) - 1]) }).join('');
    return `<g transform="rotate(${a})">${poly(p, T[2])}${rim}<clipPath id="${id}">${poly(q, '#000')}</clipPath><g clip-path="url(#${id})">${poly(q, T[2])}${poly([[-w, -d], [-w * .42, -d], [-w * .86, d], [-w, d]], T[1])}${poly([[-w * .34, -d], [-w * .29, -d], [-w * .73, d], [-w * .78, d]], T[1])}${poly([[-w * .16, d / 2], [0, -d * .1], [0, d / 2]], T[3])}</g>${deco}</g>`;
  }
  const word = (a, x, y, s, t, c) => `<text transform="translate(${x} ${y})${Math.abs(a) > 90 ? ' rotate(180)' : ''}" font-family="system-ui" font-size="${s}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${c}">${t}</text>`;
  // the cable: the burner's hose, in black
  const cable = (a, w, h) => { const d = `M${-w + 6} 0C${-w - 70} 0 ${-w - 60} 70 ${-w - 130} 74S${-w - 190} 20 ${-w - 250} 26`, B = TONE.black, g = (c, sw, y, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" transform="translate(0 ${y})" ${more}/>`;
    return `<g transform="rotate(${a})">${g('var(--shadow,#22384A)', 26, 30, 'opacity=".4" filter="url(#eq-soft)"')}${g(B[2], 24, 14)}${g(B[4], 8, 22)}${g(B[1], 6, 8)}${poly(rect(-w - 30, -20, 34, 58), B[3])}${poly(rect(-w - 30, -20, 34, 14), B[1])}</g>` };
  // the metal nose the light comes out of
  const nose = (a, x, d, h, lens) => { const S = TONE.steel, p = rect(-4, -d / 2, x, d).map(q => spin(q, a)), y = k => -d / 2 + d * k; return sides(p, h, S) + `<g transform="rotate(${a})">${poly(rect(-4, y(0), x, d), S[2])}${poly(rect(-4, y(0), x, d * .1), S[3])}${poly(rect(-4, y(.16), x, d * .2), S[0])}${poly(rect(-4, y(.62), x, d * .38), S[3])}${poly(rect(-4, y(.76), x, d * .14), S[4])}${poly(rect(x * .45, y(0), 5, d), S[4], 'opacity=".6"')}${lens}</g>` };
  const screw = (x, y) => circle(x + 2, y + 3, 11, TONE.black[4], 'opacity=".5"') + circle(x, y, 11, TONE.steel[3]) + `<path d="M${x - 11} ${y}A11 11 0 0 1 ${x + 7} ${y - 8}L${x - 7} ${y + 8}Z" fill="${TONE.steel[1]}"/><path d="M${x - 6} ${y + 5}L${x + 6} ${y - 5}" stroke="${TONE.steel[4]}" stroke-width="3"/>`;
  function laser(a) { // the front of the box is at 0,0
    const h = 52, B = TONE.black, Y = ['#FFF1A8', '#FFC22E', '#D39E37'], p = cut(440, 240).map(q => spin(q, a));
    return shadow(p, h, 60, 'opacity=".5" filter="url(#eq-soft)"') + cable(a, 440, h) + nose(a, 44, 84, h * .8, poly(rect(33, -11, 7, 22), TONE.hose[4]) + poly(rect(33, -11, 7, 8), TONE.hose[2])) + sides(p, h, B)
      + lid(a, 440, 240, B, poly(rect(-336, -52, 212, 112), B[4], 'opacity=".5"') + poly(rect(-340, -60, 212, 112), Y[1]) + poly([[-340, -60], [-230, -60], [-290, 52], [-340, 52]], '#FFD66B') + poly(rect(-340, 42, 212, 10), Y[2]) + word(a, -234, -6, 50, 'LASER', B[4])
        + circle(-62, -56, 21, B[4]) + circle(-62, -58, 16, '#3A8F4C') + `<path d="M-78 -58A16 16 0 0 1 -50 -69L-73 -46Z" fill="#6BE07A"/><circle cx="-68" cy="-64" r="3.500" fill="#F7FBFD"/>`
        + poly(rect(-86, 6, 48, 70), B[4]) + poly(rect(-81, 11, 38, 30), TONE.hose[2]) + poly(rect(-81, 11, 38, 9), TONE.hose[0]) + poly(rect(-81, 41, 38, 30), TONE.hose[3]) + screw(-405, -88) + screw(-405, 88));
  }
  function rayBox(a) {
    const h = 74, T = TONE.blue, p = cut(600, 380, 34).map(q => spin(q, a));
    return shadow(p, h, 70, 'opacity=".5" filter="url(#eq-soft)"') + cable(a, 600, h) + nose(a, 56, 210, h * .8, poly(rect(42, -12, 10, 24), '#FFF1A8')) + sides(p, h, T)
      + lid(a, 600, 380, T, [0, 1, 2, 3, 4].map(i => { const x = -236 + i * 40; return `<rect x="${x}" y="-96" width="20" height="192" rx="10" fill="${T[4]}"/><rect x="${x + 4}" y="-92" width="13" height="184" rx="6.500" fill="${TONE.black[4]}"/><path d="M${x + 18} -84V84" stroke="${T[0]}" stroke-width="3"/>` }).join('')
        + poly(rect(-512, -46, 206, 100), T[4], 'opacity=".6"') + poly(rect(-516, -54, 206, 100), TONE.ceramic[2]) + poly([[-516, -54], [-400, -54], [-450, 46], [-516, 46]], TONE.ceramic[0]) + poly(rect(-516, 38, 206, 8), TONE.ceramic[4]) + word(a, -413, -6, 40, 'RAY BOX', TONE.black[2])
        + [[-560, -148], [-44, -148], [-560, 148], [-44, 148]].map(q => screw(...q)).join(''));
  }
  // a panel leaning back on a stand, so its cells show from above; its low front edge is at x = 0. on: light is falling on it
  function panel(a, on) {
    const h = 40, w = 328, d = 150, B = TONE.black, T = TONE.blue, S = TONE.steel, p = rect(-d, -w / 2, d, w).map(q => spin(q, a)), cw = 60, ch = 50;
    const wire = (y, T2, e) => { const q = `M-150 ${y}C-215 ${y} -190 ${y + e * 60} -250 ${y + e * 62}`; return `<path d="${q}" fill="none" stroke="var(--shadow,#22384A)" stroke-width="14" opacity=".4" transform="translate(6 24)" filter="url(#eq-soft)"/><path d="${q}" fill="none" stroke="${T2[3]}" stroke-width="12" transform="translate(0 12)"/><path d="${q}" fill="none" stroke="${T2[1]}" stroke-width="5" transform="translate(-1 9)"/><g transform="translate(-250 ${y + e * 62 + 11})">${poly([[4, -11], [-34, -13], [-62, -5], [-62, 5], [-34, 13], [4, 11]], T2[2])}${poly([[4, -11], [-34, -13], [-62, -5], [-34, -5], [4, -4]], T2[1])}${poly([[-58, -6], [-84, -3], [-84, 5], [-58, 6]], S[2])}${poly([[-58, -6], [-84, -3], [-84, 0], [-58, 0]], S[0])}</g>` };
    const cells = [0, 1].flatMap(i => [0, 1, 2, 3, 4].map(j => { const x = -d + 13 + i * (cw + 5), y = -w / 2 + 14 + j * (ch + 10); return poly(rect(x, y, cw, ch), on ? T[2] : T[4]) + poly([[x, y], [x + cw * .7, y], [x + cw * .25, y + ch], [x, y + ch]], on ? T[1] : T[3]) + (on ? poly([[x + 4, y + 4], [x + cw * .45, y + 4], [x + cw * .32, y + 13], [x + 4, y + 13]], T[0]) : '') + [.33, .66].map(k => poly(rect(x + cw * k, y, 2, ch), S[1], 'opacity=".55"')).join('') })).join('');
    return `<g transform="rotate(${a})">${wire(-34, TONE.black, -1)}${wire(34, TONE.hose, 1)}</g>` + shadow(p, h, 50, 'opacity=".5" filter="url(#eq-soft)"') + sides(p, h, B)
      + `<g transform="rotate(${a})">${poly(rect(-d, -w / 2, d, w), B[2])}${poly(rect(-d, -w / 2, 8, w), B[3])}${cells}${poly(rect(-10, -w / 2, 10, w), S[2])}${poly(rect(-4, -w / 2, 4, w), S[0])}</g>`;
  }
  // a wooden board standing on the bench; w and l in this drawing's units
  let boards = 0;
  function board(w, l) {
    const h = 58, W = TONE.wood, p = rect(-w / 2, -l / 2, w, l), id = 'bd' + boards++, long = l > w, L = Math.max(w, l), D = Math.min(w, l);
    const grain = Array.from({ length: Math.ceil(L / 150) }, (_, i) => { const x = -L / 2 + 20 + i * 150, y = -D / 2 + D * [.3, .68, .46][i % 3]; return poly([[x, y], [x + 60, y - 4], [x + 120, y], [x + 60, y + 5]], W[3]) }).join('');
    return shadow(p, h, 56, 'opacity=".55" filter="url(#eq-soft)"') + sides(p, h, W) + poly(p, W[2]) + `<clipPath id="${id}">${poly(p, '#000')}</clipPath><g clip-path="url(#${id})"><g transform="rotate(${long ? 90 : 0})">${poly(rect(-L / 2, -D / 2, L, D * .3), W[1], long ? 'transform="scale(1 -1)"' : '')}${grain}</g></g>` + poly(rect(-w / 2, -l / 2, w, 7), W[0]) + poly(rect(-w / 2, -l / 2, 7, l), W[0]) + poly(rect(w / 2 - 6, -l / 2, 6, l), W[3]);
  }
  // ---- from here on in the stage's own units (1280 x 720)
  // clear plastic protractor, r 122, its zero line along the normal a. Numbers are the game's own text, so they stay big enough to read.
  function protractor(a) {
    const r = 122, q = 74, at = (d, k) => spin([k, 0], a + d).map(f).join(' '), arc = (k, d0, d1, rev) => `A${k} ${k} 0 0 ${rev ? 0 : 1} ${at(d1, k)}`;
    const part = (r1, r0, d0, d1, c, o) => `<path d="M${at(d0, r1)}${arc(r1, d0, d1)}L${at(d1, r0)}${arc(r0, d1, d0, 1)}Z" fill="${c}" opacity="${o}"/>`;
    let h = part(r, q, -90, 0, '#C9DFE8', .3) + part(r, q, 0, 90, '#C9DFE8', .3) + part(r, q, -62, -34, '#fff', .2) + part(r, q, -29, -24, '#fff', .24) + part(r, q, 50, 78, '#5F8A9E', .22) + part(r, r - 4, -90, 0, '#F2FBFF', .95) + part(r, r - 4, 0, 90, '#F2FBFF', .95) + part(q + 3, q, -90, 0, '#7FA8BA', .8) + part(q + 3, q, 0, 90, '#7FA8BA', .8);
    for (let d = -90; d <= 90; d += 5) h += `<path d="M${at(d, r - 4)}L${at(d, d % 10 ? r - 10 : d % 30 ? r - 15 : r - 22)}" stroke="#F2FBFF" stroke-width="${d % 30 ? 2 : 3.5}"/>`;
    return h;
  }
  // the brass knob on the dotted line; arrows show that it slides sideways
  const knob = `<ellipse cx="3" cy="8" rx="25" ry="24" fill="#10161C" opacity=".5"/>${circle(0, 5, 24, TONE.brass[4])}${circle(0, 0, 24, TONE.brass[2])}<path d="M-24 0A24 24 0 0 1 16.600 -17.300L-16.600 17.300A24 24 0 0 1 -24 0Z" fill="${TONE.brass[1]}"/><path d="M-19 -2A19 19 0 0 1 1 -19L-1 -15A15 15 0 0 0 -15 -1Z" fill="${TONE.brass[0]}"/><path d="M-6 -13L0 -20 6 -13ZM-6 13L0 20 6 13Z" fill="${TONE.black[4]}"/>${circle(0, 0, 7, TONE.brass[4])}${circle(0, 1, 5.5, TONE.brass[3])}`;
  // periscope, cut open: white tube, black corners. Inside it runs from x 500 to 620; light comes in at the right of the top and goes out at the left of the bottom
  const periscope = (() => { const B = TONE.black, C = TONE.ceramic, S = TONE.steel, box = (x, y, w, h, c) => poly(rect(x, y, w, h), c);
    const inside = box(500, 206, 120, 294, C[3]) + poly([[500, 206], [560, 206], [530, 500], [500, 500]], C[2]) + box(596, 206, 24, 294, C[4]) + box(500, 206, 120, 12, '#8E8577') + [84, 490].map(y => box(500, y, 120, 126, S[4]) + poly([[500, y], [570, y], [520, y + 126], [500, y + 126]], S[3])).join('') + box(500, 490, 120, 6, B[2]) + box(500, 84, 120, 8, B[2]);
    const tubeSide = (x, k) => box(x, 206, 14, 294, k ? C[2] : C[0]) + box(x + 9, 206, 5, 294, k ? C[4] : C[2]);
    const corner = (m, y0) => `<g transform="${m}">${poly([[480, 206], [480, 106], [508, 78], [636, 78], [636, 92], [514, 92], [500, 106], [500, 206]], B[2])}${poly([[480, 206], [480, 106], [508, 78], [636, 78], [636, 83], [511, 83], [486, 109], [486, 206]], B[y0 ? 4 : 1])}${poly([[620, 198], [636, 198], [636, 228], [614, 228], [614, 206], [620, 206]], B[2])}${poly([[476, 198], [504, 198], [504, 224], [476, 224]], B[3])}${poly([[476, 198], [504, 198], [504, 204], [476, 204]], B[y0 ? 4 : 1])}</g>`;
    return { back: `<ellipse cx="572" cy="640" rx="110" ry="11" fill="#1F4A33" opacity=".45" filter="url(#eq-soft)"/>` + inside, front: tubeSide(486, 0) + tubeSide(620, 1) + corner('', 0) + corner('translate(1120 700) rotate(180)', 1) + poly([[520, 616], [600, 616], [618, 642], [502, 642]], S[3]) + poly([[520, 616], [560, 616], [544, 642], [502, 642]], S[1]) };
  })();
  const kite = `<path d="M2 52Q34 82 8 108T26 160" fill="none" stroke="#F7FBFD" stroke-width="4"/>${[[14, 84, 20, '#FFC22E', '#D39E37'], [10, 122, -16, '#E2603A', '#B03F24'], [25, 156, 24, '#2F73D6', '#17458F']].map(([x, y, r, c, d]) => `<g transform="translate(${x} ${y}) rotate(${r})">${poly([[0, 0], [-19, -10], [-19, 10]], c)}${poly([[0, 0], [19, -10], [19, 10]], d)}</g>`).join('')}
    ${poly([[0, -56], [0, -8], [-42, -8]], '#F58A5C')}${poly([[0, -56], [42, -8], [0, -8]], '#E2603A')}${poly([[-42, -8], [0, -8], [0, 56]], '#FFC22E')}${poly([[42, -8], [0, -8], [0, 56]], '#D39E37')}${poly([[-6, -46], [-34, -14], [-26, -14], [-4, -39]], '#FFC9A8')}${poly([[-34, -3], [-8, -3], [-8, 3], [-29, 3]], '#FFE9AE')}${poly([[-2.5, -54], [2.5, -54], [2.5, 54], [-2.5, 54]], '#7E5222')}${poly([[-40, -10], [40, -10], [40, -6], [-40, -6]], '#A66F33')}`;
  // an eye from the side, looking to the right
  const eye = `<path d="M16 -40C-26 -52 -74 -34 -82 2C-76 38 -26 52 16 40C4 28 0 16 0 0S4 -28 16 -40Z" fill="#C67F52"/><path d="M16 -40C-26 -52 -74 -34 -82 2C-66 -26 -26 -38 6 -28Z" fill="#E0A075"/><path d="M-82 2C-76 38 -26 52 16 40C10 35 6 30 4 25C-28 38 -66 26 -82 2Z" fill="#9A5A36"/>
    <path d="M10 -27C-18 -34 -52 -20 -60 2C-50 24 -18 34 10 27C22 12 22 -12 10 -27Z" fill="#F8F5EE"/><path d="M-60 2C-50 24 -18 34 10 27C14 22 16 17 17 12C-10 24 -40 20 -60 2Z" fill="#CFC6B5"/><path d="M12 -24C2 -14 2 14 12 24C21 12 21 -12 12 -24Z" fill="#7E5222"/><path d="M12 -24C6 -18 4 -8 4 0L18 0C18 -9 16 -18 12 -24Z" fill="#A66F33"/><path d="M15 -11C10 -6 10 6 15 11C19 5 19 -5 15 -11Z" fill="#10161C"/><circle cx="12" cy="-9" r="3.500" fill="#fff"/>
    <path d="M16 -40C-22 -52 -60 -34 -66 -6C-44 -32 -14 -38 12 -28Z" fill="#10161C"/><path d="M8 -40Q18 -46 21 -58Q26 -46 17 -37ZM-10 -42Q-3 -50 -4 -63Q5 -50 0 -41ZM-29 -39Q-26 -48 -31 -60Q-19 -50 -19 -41ZM-46 -31Q-47 -40 -55 -50Q-41 -44 -37 -35Z" fill="#10161C"/>`;
  // brick wall from the side: w wide, h high, middle at 0,0
  function bricks(w, h) {
    const K = [['#D9785A', '#C25F43', '#9C4530'], ['#CC6A4C', '#B5533A', '#8E3C29'], ['#E08B6B', '#CB6E4F', '#A34C35']], x0 = -w / 2, y0 = -h / 2, out = [poly(rect(x0, y0, w, h), '#B5AB99')];
    const one = (x, y, bw, i) => { const [l, m, d] = K[i % 3]; return poly(rect(x, y, bw, 17), m) + poly(rect(x, y, bw, 4), l) + poly(rect(x, y + 14, bw, 3), d) };
    for (let i = 0; i * 21 < h - 4; i++) { const y = y0 + i * 21 + 3; out.push(i % 2 ? one(x0 + 2, y, w - 4, i) : one(x0 + 2, y, w / 2 - 4, i + 1) + one(1, y, w / 2 - 3, i * 7 + 2)) }
    return `<ellipse cx="${w * .7}" cy="${h / 2 + 2}" rx="${w * 1.6}" ry="10" fill="#1F4A33" opacity=".45" filter="url(#eq-soft)"/>` + out.join('') + poly(rect(w * .22, y0, w * .28, h), '#3A1A12', 'opacity=".28"') + poly(rect(x0 - 9, y0 - 14, w + 18, 18), TONE.ceramic[3]) + poly(rect(x0 - 9, y0 - 14, w + 18, 7), TONE.ceramic[1]) + poly(rect(w * .22, y0 - 7, w * .28 + 9, 11), TONE.ceramic[4]) + poly(rect(x0, y0 + 4, w, 6), '#3A1A12', 'opacity=".4"');
  }
  // bench A: dark slate, chosen 27 Dec 2026. A strip of wall with sockets at the back, a steel edge in front
  function bench(lit) {
    const [m, l, d] = lit ? ['#556473', '#647380', '#3B4853'] : ['#1A222B', '#232C36', '#10161C'], S = lit ? TONE.steel : ['#7D95A4', '#587182', '#3B4853', '#232C36', '#161D25'], R = (x, y, w, h, c, o) => poly(rect(x, y, w, h), c, o);
    const socket = x => R(x, 3, 74, 17, S[3]) + R(x, 2, 74, 15, S[1]) + R(x, 2, 74, 4, S[0]) + [12, 24, 50, 62].map(k => R(x + k - 2, 8, 4, 6, TONE.black[4])).join('');
    return R(0, 0, 1280, 720, m) + poly([[430, 24], [700, 24], [340, 696], [70, 696]], l) + poly([[750, 24], [800, 24], [440, 696], [390, 696]], l) + poly([[1170, 24], [1280, 24], [1280, 200], [1012, 696], [810, 696]], l)
      + R(0, 0, 1280, 24, S[2]) + R(0, 0, 1280, 4, S[1]) + R(0, 20, 1280, 4, S[4]) + R(0, 24, 1280, 9, d, 'opacity=".8"') + socket(440) + socket(940) + R(0, 696, 1280, 24, S[3]) + R(0, 696, 1280, 5, S[0]) + R(0, 712, 1280, 8, S[4]) + R(0, 24, 24, 672, S[3]) + R(0, 24, 6, 672, S[1]) + R(1256, 24, 24, 672, S[4]) + R(1256, 24, 5, 672, S[2]);
  }
  // three beams to compare; lit: the room lights are on, so the beam gets a dark edge
  function beam(d, kind, lit, c = ['#FF3B4E', '#FF7A86', '#FFE9EB', '#3A0710']) {
    const g = (w, col, o = 1, more = '') => `<path d="${d}" stroke="${col}" stroke-width="${w}" opacity="${o}" ${more}/>`;
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` + (kind == 1 ? g(14, c[0], .3) + g(5, c[0]) + g(2, c[2]) : kind == 2 ? (lit ? g(17, c[3], .75) : '') + g(30, c[0], .3, 'filter="url(#eq-soft)"') + g(11, c[0], .85) + g(4.500, c[2]) : (lit ? g(24, c[3], .7, 'filter="url(#eq-edge)"') : '') + g(64, c[0], lit ? .22 : .34, 'filter="url(#eq-wide)"') + g(16, c[0], .7) + g(10, c[1]) + g(5.500, '#fff')) + '</g>';
  }
  // what the eye sees: the kite in the field, in a round black frame
  const eyeView = (x, y) => `<g transform="translate(${x} ${y})">${circle(4, 6, 54, '#1F4A33', 'opacity=".45"')}${circle(0, 0, 54, TONE.black[2])}<path d="M-54 0A54 54 0 0 1 38 -38L-38 38A54 54 0 0 1 -54 0Z" fill="${TONE.black[1]}"/><clipPath id="c-view"><circle r="46"/></clipPath><g clip-path="url(#c-view)"><image href="img/kite-field.webp" x="-170" y="-46" width="250" height="141"/><g transform="translate(0 -14) scale(.5)">${kite}</g></g></g>`;
  const spark = (x, y) => `<g transform="translate(${x} ${y})"><circle r="30" fill="#FF7A86" opacity=".45" filter="url(#eq-soft)"/>${poly([[0, -26], [4, -4], [26, 0], [4, 4], [0, 26], [-4, 4], [-26, 0], [-4, -4]], '#fff')}<circle r="8" fill="#fff"/></g>`;
  const defs = '<defs><filter id="eq-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter><filter id="eq-wide" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1480" height="920"><feGaussianBlur stdDeviation="15"/></filter><filter id="eq-edge" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1480" height="920"><feGaussianBlur stdDeviation="2.500"/></filter></defs>';
  return { mirror, table, laser, rayBox, panel, board, protractor, knob, periscope, kite, eye, bricks, bench, beam, spark, eyeView, defs };
})();
