// The one colour rule of Colour Stage. A colour is [red, green, blue], each 0 to 1. Every colour on the page comes from here.
const COL = { red: [1, 0, 0], green: [0, 1, 0], blue: [0, 0, 1], yellow: [1, 1, 0], magenta: [1, 0, 1], cyan: [0, 1, 1], white: [1, 1, 1], black: [0, 0, 0] };
const addLight = (...a) => [0, 1, 2].map(i => Math.min(1, a.reduce((s, c) => s + c[i], 0))); // lamps on one screen
const through = (...a) => [0, 1, 2].map(i => a.reduce((s, c) => s * c[i], 1)); // light through filters, or back from a costume
// paint stirred together in equal parts: each paint goes on absorbing. Values by eye for school paints
const PAINT = { red: [.86, .1, .1], green: [.1, .6, .2], blue: [.1, .25, .75], cyan: [.04, .62, .88], magenta: [.86, .1, .52], yellow: [.98, .87, .08] };
const stir = (...a) => [0, 1, 2].map(i => a.reduce((s, c) => s * c[i], 1) ** (1 / a.length));
const nums = c => c.map(v => Math.round(v * 255)), hex = c => '#' + nums(c).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
const readHex = t => { let m = t.trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(m)) m = m.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/i.test(m) ? [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16) / 255) : null; };
const colourName = c => {
  const hi = Math.max(...c), lo = Math.min(...c), d = hi - lo; if (hi < .06) return 'Black'; const s = d / hi; if (s < .1) return hi > .93 ? 'White' : hi > .5 ? 'Grey' : 'Dark grey';
  const [r, g, b] = c, h = 60 * (hi == r ? ((g - b) / d + 6) % 6 : hi == g ? (b - r) / d + 2 : (r - g) / d + 4);
  const n = [[14, 'red'], [44, 'orange'], [68, 'yellow'], [95, 'lime green'], [160, 'green'], [198, 'cyan'], [226, 'sky blue'], [252, 'blue'], [285, 'purple'], [322, 'magenta'], [346, 'pink'], [361, 'red']].find(([a]) => h < a)[1], t = (hi < .45 ? 'dim ' : s < .45 ? 'pale ' : '') + n;
  return t[0].toUpperCase() + t.slice(1);
};
// the everyday word for a paint colour: dark orange is brown
const paintName = c => { const hi = Math.max(...c), lo = Math.min(...c), n = colourName(c); if (hi > .75 && lo > .18 && (hi - lo) / hi < .78 && /^(Red|Pale red|Pink|Pale pink)/.test(n)) return 'Pink'; if (hi < .4 && (hi - lo) / hi < .4) return 'Dark grey'; if (/^Dim (orange|red|yellow|lime)/.test(n) || hi < .64 && /^(Red|Orange)/.test(n)) return 'Brown'; return n.replace('Dim magenta', 'Dark purple').replace('Dim', 'Dark').replace('Pale', 'Light'); };
const brushName = b => b.names.length == 1 ? b.names[0][0].toUpperCase() + b.names[0].slice(1) : paintName(b.c); // straight from the tube: its own name
