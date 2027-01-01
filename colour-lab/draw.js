// The drawings of Colour Lab, from the still pictures approved 1 Jan 2027. No outlines, 3 to 5 hard tones, light from the top left.
// Every scene is drawn on the same sheet, 1190 x 938 units, and gives back SVG text. Colours come from colour.js.
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, E = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`, C = (x, y, r, f, o) => E(x, y, r, r, f, o), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const RGB = ['red', 'green', 'blue'], cap = t => t[0].toUpperCase() + t.slice(1), turn = v => -135 + 270 * v, inkOn = c => .3 * c[0] + .59 * c[1] + .11 * c[2] > .52 ? '#14202C' : '#fff';
const INK = '#24272B', PALE = '#F6F6F4', bl = TONE.blue, st = TONE.steel, bk = TONE.black, br = TONE.brass, wd = TONE.wood;
let Z = 1; // words grow on a small screen, so that they stay readable
const say = (x, y, t, z = 21, c = '#fff', w = 600, a = 'middle') => `<text x="${x}" y="${y}" font-size="${+(z * Z).toFixed(1)}" font-weight="${w}" text-anchor="${a}" fill="${c}">${t}</text>`;
const G = (id, stops, o = '', kind = 'linear') => `<${kind}Gradient id="${id}" ${o}>${stops.map(([a, c]) => `<stop offset="${a}" stop-color="${c}"/>`).join('')}</${kind}Gradient>`, RG = (id, stops, o) => G(id, stops, o, 'radial');
const blur = (id, n, m = 30) => `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%"><feGaussianBlur stdDeviation="${n}"/></filter>`, DEFS = blur('b2', 2, 10) + blur('b6', 6) + blur('eq-soft', 9) + blur('b30', 34, 60);
const act = (what, name, more = '') => `data-key="${what}" data-act="${what}" tabindex="0" role="button" aria-label="${name}" class="hit" ${more}`; // a thing in the scene that works by mouse, finger and keys
const ring = (x, y, w, h, r = 14) => `<rect class="ring" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#F3C34B" stroke-width="5"/>`;
const pill = (x, y, w, what, words, on, h = 48) => `<g ${act(what, words, on == null ? '' : `aria-pressed="${on}"`)}>${R(x, y, w, h, on ? INK : PALE, 'rx="13"')}${say(x + w / 2, y + h / 2 + 7, words, 19, on ? '#fff' : INK)}${ring(x - 4, y - 4, w + 8, h + 8, 17)}</g>`;
const far = (y, a, b, line) => R(-3000, -2000, 7000, 5000, a) + R(-3000, y, 7000, 3000, b) + R(-3000, y, 7000, 5, line);

const shade = (c, k) => hex(c.map(q => k < 1 ? q * k : q + (1 - q) * (k - 1))), clear = c => c.map(v => v < .06 ? 0 : v);
// The pages draw in mixer.js, desk.js (paint), bench.js (torches and filters) and award.js
