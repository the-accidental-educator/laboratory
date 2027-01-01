// The standard screen: pages, side panel, Mr. Aruvi, saving, and one way of handling mouse, finger and keys.
const $ = q => document.querySelector(q), body = document.body, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), copy = o => JSON.parse(JSON.stringify(o)), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, readTime = t => 1500 + 400 * t.split(' ').length, SUIT = { thinking: 'think', tip: 'look' }, face = n => page?.sheet || /^(look|think|trophy)$/.test(n) ? `img/hero-${SUIT[n] || (/look|think/.test(n) ? n : 'trophy')}.webp` : `mirror-maze/img/${n}.webp`, KEY = 'colour-lab-2'; // on Award night he wears his award suit
const SND = {}; for (const [n, q] of Object.entries({ clap: 'd', spot: 'c', slide: 'c', cloth: 'b', lamp: 'a', knob: 'c', squeeze: 'a', brush: 'a', wash: 'a', paper: 'a', filter: 'c', out: 'b', come: 'a', drop: 'a', page: 'a', found: 'b', right: 'a', wrong: 'b', tap: 'a' })) (SND[n] = new Audio(`library/sounds/colour/${n}-${q}.mp3`)).preload = 'none'; // chosen by the teacher, 1 Jan 2027
const play = n => { if (!M.sound) return; const a = SND[n]; a.currentTime = 0; a.volume = /knob|page|brush|slide/.test(n) ? .3 : .6; a.play().catch(() => {}); };
let M = { page: 'mixer', kept: {}, cards: {}, photo: false, muted: false, sound: false }, page, tab = 'Prediction', words = null, tale = null, paused = still, k = 1, hold = null, due = 0;
try { const old = JSON.parse(localStorage.getItem(KEY)); if (old?.kept) M = { ...M, ...old }; } catch {}
const save = () => { clearTimeout(save.t); save.t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch {} }, 250); };
const K = () => M.kept[page.id], S = () => K().s, fresh = p => ({ s: p.start(), step: 0, guess: null, bad: [], done: false, past: {}, rows: [] }), isDone = i => i == K().step ? K().done : !!K().past[i]?.done;
// a question is open until he has explained it. While the thing it asks about is on show, its name is hidden
const quest = () => page.quiz?.[K().step], ready = () => { const q = quest(); return !!q && !K().done && K().guess != null && (!q.test || !!q.test(S())); }, hidden = s => !!page?.quiz?.some((q, i) => !isDone(i) && K().step < page.quiz.length && !!(q.hide || q.test)?.(s));
function toQuestion(n) { const q = K(), { guess, bad, done } = q; q.past[q.step] = { guess, bad, done }; q.step = clamp(n, 0, page.quiz.length); Object.assign(q, { guess: null, bad: [], done: false }, q.past[q.step]); } // forward and back as you like; nothing is lost
// "Set it up for me": plays the question's own `set`, one small step after the other, so the student sees what is done. Any press stops it
function* setStage() { const s = S(), r = ROWS[nowRow(s)]; yield [{ jacket: r.j, spots: [0, 1, 2].map(i => r.l[i] || r.l[0]), power: [1, 1, 1], ...copy(HOME) }, 0]; }
function demo() { demo.stop(); demo.run = page.sheet ? setStage() : quest().set(); const step = () => { const { value, done } = demo.run.next(); if (done) { demo.run = null; check(); return panel(); } set(value[0]); demo.t = setTimeout(step, value[1]); }; step(); }
demo.stop = () => { clearTimeout(demo.t); if (demo.run) { demo.run = null; panel(); } };

// ---- drawing ----
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function draw() { if (due) return; due = requestAnimationFrame(() => { due = 0; paintAll(); }); }
const last = {}, fill = (q, h) => { if (last[q] != h) { last[q] = h; $(q).innerHTML = h; } }; // only what changed is drawn again
function paintAll() {
  const on = document.activeElement, key = $('#stage').contains(on) && on.dataset?.key; fill('#scene', page.art(S())); fill('#front', page.front?.(S()) || '');
  if (key && !on.isConnected) $(`#stage [data-key="${key}"]`)?.focus({ preventScroll: true }); page.back?.cv.toggleAttribute('hidden', false);
  for (const n of document.querySelectorAll('.num')) { const i = +n.dataset.num, a = page.num?.at(S(), i); n.hidden = !a; if (a && document.activeElement != n) { n.value = Math.round(page.num.get(S(), i) * 255); n.setAttribute('aria-label', page.num.name(i)); if (n.at != a.join() + k) { n.at = a.join() + k; put(n, ...a); n.style.fontSize = Math.max(8, 20 * k * Math.min(Z, 1.15)) + 'px'; } } }
  const c = $('#code'); c.hidden = !page.code; if (document.activeElement != c && !c.hidden) { c.value = hex(mixed(S().v)); c.removeAttribute('aria-invalid'); }
}
const put = (e, x, y, W, H) => Object.assign(e.style, { left: (x - 20) * k + 'px', top: (y - 62) * k + 'px', width: W * k + 'px', height: H * k + 'px' });
function size() {
  const r = $('#room'), w = r.clientWidth, h = r.clientHeight, st = $('#stage').style; k = Math.max(.1, Math.min((w - 12) / 1190, (h - 8) / 938)); Z = clamp(15.5 / (21 * k), 1, 1.35);
  st.width = 1190 * k + 'px'; st.height = 938 * k + 'px'; st.left = (w - 1190 * k) / 2 + 'px'; st.top = (h - 938 * k) / 2 + 'px';
  put($('#code'), 706, 922, 142, 40); $('#code').style.fontSize = Math.max(8, 19 * k * Math.min(Z, 1.15)) + 'px'; put(WET.cv, PAPER.x, PAPER.y, PAPER.w, PAPER.h); page?.back?.size(w, h, k, (w - 1190 * k) / 2, (h - 938 * k) / 2); if (tale != null) bubble(); last['#scene'] = last['#front'] = null; draw();
}
// ---- the side panel: he is on top, then Prediction and Science ----
function panel() {
  const b = $('#body'), top = b.scrollTop, a = document.activeElement?.dataset?.cell, now = tab + (tab == 'Science' ? M.cards[page.id] : K().step), science = tab == 'Science';
  $('#tabs').innerHTML = ['Prediction', 'Science'].map(t => `<button role="tab" data-tab="${t}" aria-selected="${t == tab}">${t}</button>`).join('');
  b.innerHTML = science ? cardHtml() : page.sheet ? sheetHtml(S()) : quizHtml(); b.scrollTop = panel.was == now ? top : 0; panel.was = now; panel.ready = ready();
  const n = cardNo(), all = CARDS[page.id].length; $('#foot').innerHTML = science ? `<button data-card="-1" class="turn" aria-label="Previous card" ${n ? '' : 'disabled'}>${icon('M15 5l-7 7 7 7')}</button><span>${n + 1} of ${all}</span>${n < all - 1 ? `<button data-card="1" class="turn main" aria-label="Next card">${icon('M9 5l7 7-7 7')}</button>` : '<button data-tab="Prediction" class="main">To the questions</button>'}` : `<button data-do="again">Start again</button><button data-do="save" class="main">${page.sheet ? 'Add my test' : 'Keep my result'}</button>`;
  if (a) b.querySelector(`[data-cell="${a}"]:not(:disabled)`)?.focus({ preventScroll: true }); guide(); }
const cardNo = () => Math.min(M.cards[page.id] || 0, CARDS[page.id].length - 1), cardNow = () => CARDS[page.id][cardNo()];
function cardHtml() { const c = cardNow(), n = cardNo(); return c.html().replace('<h3>', `<h3>${n + 1}. `) + (n == CARDS[page.id].length - 1 ? `<p class="about"><b>About this model.</b> ${page.about}</p>` : ''); }
function quizHtml() { const q = K(), A = quest(), n = page.quiz.length, set = ready(), cell = (r, k) => `<td>${r[k]}</td>`; let h = '', left = page.quiz.filter((_, i) => !isDone(i)).length; const top = t => `<div class="qt"><button data-q="-1" aria-label="Question before" ${q.step ? '' : 'disabled'}>${icon('M15 5l-7 7 7 7')}</button><small>${t}</small><button data-q="1" aria-label="Next question" ${q.step < n ? '' : 'disabled'}>${icon('M9 5l7 7-7 7')}</button></div>`;
  if (!A) h = `<div class="qn">${top(left ? `${n - left} of ${n} questions done` : `All ${n} questions done`)}Now test your own ideas. Press “Keep my result” to save one.</div>`;
  else { h = `<div class="qn" id="ask">${top(`Question ${q.step + 1} of ${n}`)}${A.q}${q.done ? '' : q.guess == null ? '' : `<p class="do">${set && A.test ? '<b>Look.</b> What do you see? Press it.' : A.test ? A.do : ''}</p>`}</div>`;
    h += q.done ? `<div class="deep"><b class="word">${A.test ? 'You saw' : 'Answer'}: ${A.pick[A.ans]}</b><br>${A.then}</div><button class="wipe main" data-do="next">${q.step < n - 1 ? 'Next question' : 'Finish'}</button>`
      : `${q.guess != null && !set && !demo.run ? '<button class="wipe main set" data-do="set">Set it up for me</button>' : ''}<div class="op" role="group" aria-labelledby="ask">${A.pick.map((p, i) => `<button data-pick="${i}" aria-pressed="${q.guess == i}" class="${q.guess == i ? 'on' : ''} ${q.bad.includes(i) ? 'bad' : ''}" ${q.bad.includes(i) ? 'disabled' : ''}>${p}</button>`).join('')}</div>${q.bad.length ? '<p class="again">Not yet. Look again.</p>' : ''}`; }
  const rows = q.rows.map(r => `<tr>${r.colour ? `<td colspan="2"><i class="chip" style="background:${esc(r.colour)}"></i>${esc(r.name)}</td>` : `<td>${esc(r.name)}</td><td>${esc(r.p)}</td>`}<td>${esc(r.saw)}</td></tr>`).join(''), wait = A && !q.done && q.guess != null && A.test ? `<tr class="e"><td>${esc(A.row)}</td><td>${esc(A.pick[q.guess])}</td><td>${set ? 'you tell me' : 'test it now'}</td></tr>` : '';
  return h + (rows || wait ? `<table class="tt"><thead><tr><th>My tests</th><th>Predicted</th><th>Saw</th></tr></thead>${rows}${wait}</table>` : '') + (q.rows.length > 2 && !A ? '<button class="wipe" data-do="wipe">Clear these results</button>' : ''); }
function choose(n) { const q = K(), A = quest(); // first press: the prediction. After the test: what you see
  if (q.guess == null && A.test) { q.guess = n; play('tap'); tell([ready() ? 'Good. Now look and tell me what you see.' : 'Good. Write it in your notebook. Now test it.', 'tip']); }
  else if (A.test && !ready()) { if (!q.bad.length) q.guess = n; play('tap'); tell(['That is your prediction. Now test it, or press “Set it up for me”.', 'tip']); } // still the prediction: it may change until the test is ready
  else if (n == A.ans) { q.guess ??= n; if (!q.first) q.first = q.guess; q.rows.push({ name: A.row, p: A.pick[q.bad.length && !A.test ? q.bad[0] : q.guess], saw: A.pick[n] }); q.done = true; q.bad = []; play('right'); const say = [A.then, q.step % 2 ? 'explain' : 'thumbsup']; tell(say); if (!M.muted) story.own = setTimeout(() => story(0, [say]), 700); }
  else { q.bad.push(n); play('wrong'); oops(A.look); }
  panel(); draw(); save(); $('#body [data-do=next]')?.focus({ preventScroll: true }); }
// ---- a wrong "I see": he drops in from the top, in the clothes of this page, and asks you to look again ----
function oops(line) { words = [line, 'thinking']; clearTimeout(oops.t); const d = $('#drop'); d.hidden = true; if (M.muted) return guide(); d.querySelector('p').textContent = /^Look/.test(line) ? line : `Look carefully! ${line}`; d.querySelector('img').src = face(page.sheet ? 'look' : 'careful'); void d.offsetWidth; d.hidden = false; setTimeout(() => play('drop'), 250); body.classList.add('oops'); oops.t = setTimeout(up, readTime(line) + 2200); guide(); }
function up() { clearTimeout(oops.t); $('#drop').hidden = true; body.classList.remove('oops'); if (page) guide(); }
$('#drop').onclick = up;
function typed(c) { // a box of the table is filled
  const s = S(), v = c.value.trim(), [i, k] = c.dataset.cell; s.row = +i; const r = s.sheet[i]; if (r[k] == v) return; r[k] = v; r.bad = false; let next = `${i}o`;
  if (k == 'p') { if (v) { play('tap'); guide.fresh = false; } } else if (v && !same(s, ROWS[i])) { r.o = ''; tell(prompt3(s)); } else if (v) { r.ok = ROWS[i].yes.test(v.toLowerCase()); r.bad = !r.ok; play(r.ok ? 'right' : 'wrong'); r.ok ? tell(ROWS[i].then) : oops('Not at the light. Only at the jacket.'); if (r.ok) { next = `${+i + 1}p`; if (nowRow(s) < 0) speak(); } }
  save(); setTimeout(() => { const free = document.activeElement == body || document.activeElement == c || !document.activeElement?.isConnected; panel(); draw(); if (free && v) $(`[data-cell="${next}"]:not(:disabled)`)?.focus({ preventScroll: true }); }); }
const prompt = () => { if (page.sheet) return prompt3(S()); const q = K(), A = quest(); return !A ? page.quiz.every((_, i) => isDone(i)) ? ['All done! Now try your own ideas.', 'thumbsup'] : ['Try your own ideas. My questions are still here.', 'hips'] : q.done ? [A.then, 'explain'] : q.guess == null ? ['Predict first. A prediction can never be wrong.', 'thinking'] : ready() ? ['Look carefully. Then tell me what you see.', 'tip'] : ['Now test it. Or press “Set it up for me”.', 'explain']; };
function guide() { // his words: on top of the panel, or in the one line when the panel is hidden
  const c = tab == 'Science' && cardNow(), w = guide.fresh && words ? words : c ? [c.say, c.f] : body.classList.contains('oops') ? words : prompt(), him = $('#him'), A = quest();
  him.hidden = M.muted; him.querySelector('p').textContent = w[0]; const f = face(w[1]), i = him.querySelector('img'); if (!i.src.endsWith(f.replace('..', ''))) i.src = f; const a = $('#body .ask'); if (a) a.textContent = prompt3(S())[0];
  const n = page.sheet ? nowRow(S()) : A ? K().step : -1, t = page.sheet ? prompt3(S())[0] : !A ? 'All done. Try your own ideas.' : K().done ? A.then : K().guess == null ? A.q : ready() ? `${A.q} Tell me what you see.` : A.do;
  $('#line').innerHTML = !M.muted && guide.fresh ? `<img src="${f}" alt=""><span>${w[0]}</span>` : `${n >= 0 ? `<i>${n + 1}</i>` : ''}<span>${t}</span>`; }
function tell(w) { words = w; guide.fresh = true; clearTimeout(tell.t); tell.t = setTimeout(() => { guide.fresh = false; guide(); }, readTime(w[0]) + 800); guide(); }
function check() { if (page.sheet) { const a = ask(S()); if (a != check.was) { check.was = a; if (a) guide.fresh = false; } guide(); } else if (ready() != panel.ready) { guide.fresh = false; if (ready()) play('found'); panel(); } save(); }
function set(change) { Object.assign(S(), change); check(); draw(); if (page.sheet && tab == 'Science') panel(); }
function hide(off) { body.classList.toggle('off', off); const b = $('#pull'); b.setAttribute('aria-expanded', !off); b.setAttribute('aria-label', off ? 'Show the side panel' : 'Hide the side panel'); size(); }
function go(id) {
  demo.stop(); clearTimeout(story.own); endTale(); up(); clearTimeout(speak.t); speech = 0; page?.back?.cv.remove(); page = PAGES.find(p => p.id == id) || PAGES[0]; M.page = page.id; const old = M.kept[page.id], base = fresh(page); M.kept[page.id] = old ? { ...base, ...old, s: { ...base.s, ...old.s, held: '' } } : base; if (old && !old.past) for (let i = 0; i < old.step; i++) K().past[i] = { guess: null, bad: [], done: true };
  if (page.id == 'paint') Object.assign(S(), { brush: WET.brush() }, WET.paper); // wet paint is not kept after the page is closed
  tab = 'Prediction'; words = null; guide.fresh = false; $('#nav').innerHTML = PAGES.map(p => `<button data-go="${p.id}" ${p == page ? 'aria-current="page"' : ''}>${p.name.replace(' and filters', '<span class="long"> and filters</span>')}</button>`).join(''); body.dataset.page = page.id;
  if (page.back) $('#stage').before(page.back.cv); WET.cv.remove(); if (page.id == 'paint') $('#front').before(WET.cv); check.was = null; panel(); size(); save(); if (!M.muted) story(0); else if (page.sheet) speak(); else if (innerWidth > 1000) hide(false);
}

// ---- his talk at the start: < dots > , the next line comes by itself ----
let lines = null;
function story(n, own) { // own: what he says now instead of the opening talk
  if (tale == null) { lines = own || page.talk; play('come'); body.classList.add('here'); guide(); } tale = n; const t = lines, last = n == t.length - 1; $('#story').hidden = false; $('#big').src = face(t[n][1]); $('#bub p').textContent = t[n][0]; $('#step [data-t=back]').disabled = !n; const next = $('#step [data-t=next]'); next.classList.toggle('end', last); next.querySelector('b').textContent = last ? lines == page.talk ? 'Start' : 'OK' : ''; next.setAttribute('aria-label', last ? 'Close' : 'Next'); 
  $('#dots').innerHTML = t.map((_, i) => `<i class="${i < n ? 'was' : i == n ? 'now' : ''}"></i>`).join(''); $('#dots').style.setProperty('--t', readTime(t[n][0]) + 'ms'); $('#step').classList.toggle('still', paused); bubble(); clearTimeout(story.t); if (!paused && !last) story.t = setTimeout(() => { play('page'); story(n + 1); }, readTime(t[n][0])); if (last && lines != page.talk) story.t = setTimeout(endTale, readTime(t[n][0]) + 2500);
}
function bubble() { // above his head, its point at his face
  const r = $('#room'), w = r.clientWidth, b = $('#bub'), i = $('#big'), x = i.offsetLeft, W = i.offsetWidth; b.style.width = Math.min(410, w - 24) + 'px'; const wide = b.offsetWidth; b.style.left = clamp(x + W * .3 - wide, 12, w - wide - 12) + 'px'; b.style.top = Math.max(6, i.offsetTop + i.offsetHeight * (x + W * .3 - wide < 12 ? -.02 : .15) - b.offsetHeight - 34) + 'px'; }
$('#big').onload = () => tale != null && bubble();
function endTale() { if (tale == null) return; tale = null; clearTimeout(story.t); $('#story').hidden = true; body.classList.remove('here'); guide(); if (page.sheet && lines == page.talk) speak(); }
$('#step').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (!t) return; if (t == 'back') { play('page'); story(tale - 1); } else if (t == 'pause') { paused = !paused; story(tale); } else if (tale == lines.length - 1) { play('tap'); endTale(); $('#body .op button')?.focus({ preventScroll: true }); } else { play('page'); story(tale + 1); } };

// ---- things that happen on a tap, Enter or Space ----
function tap(what) {
  const s = S(), [a, b] = what.split('-'); let m;
  if ((m = what.match(/^nudge(\d)(.)/))) return knobTo(+m[1], s.v[m[1]] + (m[2] == '+' ? 5 : -5) / 255);
  if ((m = what.match(/^lamp(\d)/))) { play('lamp'); const v = [...s.v]; v[m[1]] = v[m[1]] ? 0 : 1; return set({ v }); }
  if (what == 'stand') { play('tap'); const dark = !s.v.some(Boolean); set({ stand: !s.stand, x: 0 }); if (dark && s.stand) tell(['It is dark in here! Turn on some lamps.', 'tip']); return; }
  if (what == 'wash') { const c = s.brush.c; WET.wash(); play('wash'); return set({ brush: WET.brush(), ...c ? { water: s.water.map((v, i) => v * .85 + c[i] * .15), swirl: hex(c) } : {} }); }
  if (what == 'sheet-new') { play('paper'); if (!WET.fresh()) return tell(['You have 12 papers. Go back and paint on an old one.', 'tip']); return set(WET.paper); }
  if (a == 'page') { const d = b == 'back' ? -1 : 1; play('paper'); WET.turn(d); return set(WET.paper); }
  if (a == 'kind') { play('tap'); return set({ kind: b }); }
  if (a == 'tube') { play('squeeze'); WET.dip(b); return set({ brush: WET.brush() }); }
  if (a == 'filter') return putGel(b);
  if ((m = what.match(/^gel(\d)/))) { play('tap'); return set({ sel: +m[1] }); }
  if ((m = what.match(/^out(\d)/))) return takeGel(+m[1]);
  if (what == 'torch') { play('tap'); return set({ sel: -1 }); }
  if (a == 'hue') { play('lamp'); return set({ tv: [...HUES[b]], white: true, sel: -1 }); }
  if (what == 'arrows') { play('tap'); return set({ arrows: !s.arrows }); }
  if (what == 'switch') { play('lamp'); return set({ white: !s.white, sel: -1 }); }
  if ((m = what.match(/^spot(\d)/))) { play('spot'); return set({ spots: s.spots.with(+m[1], s.spots[m[1]] == b ? '' : b) }); }
  if (what == 'aim') { play('slide'); return set(copy(HOME)); }
  if (what == 'winner') { play('tap'); return speak(); }
  if (a == 'jacket') { play('cloth'); return set({ jacket: b }); }
}
const knobTo = (i, v) => { const s = S(), old = Math.round(s.v[i] * 20); v = clamp(v, 0, 1); if (Math.round(v * 20) != old) play('knob'); set({ v: s.v.with(i, v) }); };
const angleAt = (i, p) => Math.atan2(S().pos[i] - p[0], p[1] - 176), tick = (a, b, n = 'knob') => { if (Math.round(a) != Math.round(b)) play(n); };
const turnLamp = (i, a) => { const s = S(); a = clamp(a, -TURN, TURN); tick(a * 6, s.tilt[i] * 6, 'slide'); set({ tilt: s.tilt.with(i, a) }); };
const slideLamp = (i, x) => { const s = S(); x = clamp(x, i ? s.pos[i - 1] + 96 : 90, i < 2 ? s.pos[i + 1] - 96 : 1140); tick(x / 60, s.pos[i] / 60, 'slide'); set({ pos: s.pos.with(i, x) }); }; // lamps on one pipe cannot pass each other
const dimTo = (i, v) => { const s = S(), old = Math.round(s.power[i] * 20); v = Math.round(clamp(v, 0, 1) * 255) / 255; if (Math.round(v * 20) != old) play('knob'); set({ power: s.power.with(i, v) }); };
// filters on the rail: kept in order from the torch to the screen, never closer than GAP
const LO = 430, HI = 940, GAP = 138, line = g => { const a = g.map(q => ({ ...q })).sort((p, q) => p.x - q.x); for (let i = 0; i < a.length; i++) a[i].x = clamp(a[i].x, i ? a[i - 1].x + GAP : LO, 2000); for (let i = a.length - 1, top = HI; i >= 0; i--) { a[i].x = Math.min(a[i].x, top); top = a[i].x - GAP; } return a; };
function putGel(n, x) { const s = S(), g = s.gels; if (g.length > 2) return tell(['Three filters are enough. Take one out first.', 'tip']); const free = x ?? [[520, 772, 900][g.length], 650, 520].find(q => g.every(p => p.x < q)) ?? HI, next = line([...g, { n, c: [...GELS[n]], x: free }]); play('filter'); set({ gels: next, sel: next.findIndex(q => q.n == n), held: '' }); }
function takeGel(i) { const g = S().gels.toSpliced(i, 1); play('out'); set({ gels: g, sel: g.length ? clamp(S().sel - (i <= S().sel), 0, g.length - 1) : -1 }); }
const slideGel = (i, x) => { const g = S().gels; x = clamp(x, i ? g[i - 1].x + GAP : LO, i < g.length - 1 ? g[i + 1].x - GAP : HI); tick(x / 50, g[i].x / 50, 'slide'); set({ gels: g.with(i, { ...g[i], x }), sel: i }); };
const mixTo = (i, v) => { const s = S(); v = Math.round(clamp(v, 0, 1) * 255) / 255; const g = picked(s); if (!g) { tick(v * 20, s.tv[i] * 20); return set({ tv: s.tv.with(i, v), white: true }); } tick(v * 20, g.c[i] * 20); set({ gels: s.gels.with(s.sel, { ...g, c: g.c.with(i, v) }) }); };
const onPaper = ([x, y]) => x > PAPER.x && x < PAPER.x + PAPER.w && y > PAPER.y && y < PAPER.y + PAPER.h;
function squeeze(n, x, y) { WET.squeeze(n, x, y); play('squeeze'); set({ held: '' }); }
function brushTo(p) { const s = S(); if (onPaper(p)) WET.stroke(...(onPaper(s.at) ? s.at : p), ...p, s.kind); s.at = p; set({ brush: WET.brush() }); }

// ---- dragging. The pointer belongs to the stage, because the picture under the finger is drawn again all the time ----
const at = e => { const r = $('#stage').getBoundingClientRect(); return [(e.clientX - r.left) / k + 20, (e.clientY - r.top) / k + 62]; };
const stage = $('#stage');
addEventListener('pointerdown', () => body.classList.add('mouse'), true); addEventListener('keydown', () => body.classList.remove('mouse'), true); // the yellow ring is only for the keyboard
stage.addEventListener('pointerdown', e => { demo.stop(); clearTimeout(story.own); if (e.target.closest('[data-act],[data-drag]')) endTale(); }, true); // he steps aside when you start to work
$('#him').onclick = $('#him').onkeydown = e => { if (e.type == 'click' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); endTale(); up(); demo.stop(); story(0); } }; $('#panel').addEventListener('focusin', e => { const c = e.target.dataset.cell; if (!c || S().row == c[0]) return; S().row = +c[0]; guide.fresh = false; panel(); draw(); }); // any row of the award table, in any order
stage.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-key]'); if (!t || e.button || hold) return; const p = at(e), d = t.dataset.drag; t.focus({ preventScroll: true }); if (t.id != 'code') e.preventDefault();
  hold = { id: e.pointerId, what: d, act: t.dataset.act, p0: p, last: p, moved: false }; stage.setPointerCapture(e.pointerId); if (d) body.classList.add('held');
  if (/^dimr/.test(d)) hold.x = S().power[d[4]]; if (/^slid\d/.test(d)) hold.x = S().pos[d[4]]; if (/^tilt/.test(d)) { hold.x = S().tilt[d[4]]; hold.from = angleAt(+d[4], p); } if (/^knob/.test(d)) hold.turn = S().v[d[4]] * 270; if (d == 'me') hold.x = S().x; if (/^gel/.test(d)) hold.x = S().gels[d[3]].x; if (/^mix/.test(d)) mixTo(+d[3], (p[0] - 912) / 190); if (d == 'paper') { if (S().brush.c) play('brush'); WET.lift(); S().at = p; brushTo(p); }
});
stage.addEventListener('pointermove', e => {
  if (!hold || e.pointerId != hold.id) return; const p = at(e), d = hold.what, s = S(); if (Math.hypot(p[0] - hold.p0[0], p[1] - hold.p0[1]) > 9) hold.moved = true; if (!d) return;
  if (/^knob/.test(d)) { const i = +d[4], a = q => Math.atan2(q[1] - 800, q[0] - LX[i]) * 180 / Math.PI, near = q => Math.hypot(q[1] - 800, q[0] - LX[i]) < 14; let q = near(p) || near(hold.last) ? 0 : a(p) - a(hold.last); q = ((q + 540) % 360) - 180; hold.turn = clamp(hold.turn + q, -40, 310); knobTo(i, clamp(hold.turn, 0, 270) / 270); }
  else if (/^slid\d/.test(d)) slideLamp(+d[4], hold.x + p[0] - hold.p0[0]); else if (/^tilt/.test(d)) { let q = angleAt(+d[4], p) - hold.from; if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI; turnLamp(+d[4], hold.x + q); }
  else if (/^dimr/.test(d)) dimTo(+d[4], hold.x + (p[0] - hold.p0[0] - p[1] + hold.p0[1]) / 170);
  else if (d == 'me') set({ x: clamp(hold.x + p[0] - hold.p0[0], -240, 240) }); else if (/^gel/.test(d)) { if (hold.moved) slideGel(+d[3], hold.x + p[0] - hold.p0[0]); } else if (/^mix/.test(d)) mixTo(+d[3], (p[0] - 912) / 190); else if (d == 'paper') for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) brushTo(at(q));
  else if (hold.moved) set({ held: d.split('-')[1], hand: p });
  hold.last = p;
});
function drop(e, lost) {
  if (!hold || e.pointerId != hold.id) return; const h = hold, p = lost ? h.last : at(e), s = S(); hold = null; body.classList.remove('held'); if (!h.moved && !lost) { if (h.act) tap(h.act); return; }
  if (h.what?.startsWith('tube')) { if (onPaper(p) && !lost) squeeze(s.held, ...p); else set({ held: '' }); }
  else if (h.what?.startsWith('filter')) { if (!lost && p[1] < 740 && p[0] > 340 && p[0] < 1060) putGel(s.held, p[0]); set({ held: '' }); }
  else if (/^gel/.test(h.what) && !lost && p[1] > 800) takeGel(+h.what[3]); // dropped back on the shelf
}
stage.addEventListener('pointerup', e => drop(e)); stage.addEventListener('pointercancel', e => drop(e, true));
stage.addEventListener('wheel', e => { const d = e.target.closest('[data-drag^=knob],[data-drag^=dimr]')?.dataset.drag; if (d?.[0] == 'd') { e.preventDefault(); dimTo(+d[4], S().power[d[4]] - clamp(e.deltaY, -30, 30) / 900); } else if (d) { e.preventDefault(); knobTo(+d[4], S().v[d[4]] - clamp(e.deltaY, -30, 30) / 900); } }, { passive: false });
stage.addEventListener('keydown', e => {
  const t = e.target.closest('svg [data-key]'); if (!t) return; const d = t.dataset.drag || '', x = { ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0, y = { ArrowDown: 1, ArrowUp: -1 }[e.key] || 0;
  if ((e.key == 'Enter' || e.key == ' ') && t.dataset.act) { e.preventDefault(); return tap(t.dataset.act); } if (/^gel/.test(d) && (e.key == 'Delete' || e.key == 'Backspace')) { e.preventDefault(); return takeGel(+d[3]); } if (!x && !y) return; e.preventDefault(); const s = S(); if (/^slid\d/.test(d)) return slideLamp(+d[4], s.pos[d[4]] + (x - y) * 10); if (/^tilt/.test(d)) return turnLamp(+d[4], s.tilt[d[4]] - (x - y) * Math.PI / 90); if (/^dimr/.test(d)) return dimTo(+d[4], s.power[d[4]] + (x - y) * (e.shiftKey ? 1 : 5) / 255);
  if (/^knob/.test(d)) knobTo(+d[4], s.v[d[4]] + (x - y) * (e.shiftKey ? 1 : 10) / 255); if (d == 'me') set({ x: clamp(s.x + x * 20, -240, 240) }); if (/^gel/.test(d)) slideGel(+d[3], s.gels[d[3]].x + (x - y) * 20); if (/^mix/.test(d)) mixTo(+d[3], (picked(s)?.c || s.tv)[d[3]] + (x - y) * (e.shiftKey ? 1 : 10) / 255);
  if (d == 'paper') brushTo([clamp((onPaper(s.at) ? s.at[0] : 560) + x * 26, PAPER.x + 20, PAPER.x + PAPER.w - 20), clamp((onPaper(s.at) ? s.at[1] : 370) + y * 26, PAPER.y + 20, PAPER.y + PAPER.h - 20)]);
});
$('#code').oninput = e => { const c = readHex(e.target.value), full = e.target.value.replace('#', '').length == 6; e.target.toggleAttribute('aria-invalid', false); if (!full) return; if (c) { play('tap'); set({ v: c }); } else bad(); };
$('#code').onkeydown = e => { if (e.key != 'Enter') return; const c = readHex(e.target.value); if (!c) return bad(); set({ v: c }); e.target.blur(); };
for (const n of document.querySelectorAll('.num')) { const i = +n.dataset.num, to = v => page.num.set(i, v); n.onfocus = () => n.select(); n.onblur = draw; n.onkeydown = e => { if (e.key == 'Enter') n.blur(); const y = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (y) { e.preventDefault(); to(page.num.get(S(), i) + y * (e.shiftKey ? 10 : 1) / 255); n.value = Math.round(page.num.get(S(), i) * 255); } };
  n.oninput = () => { const t = n.value.replace(/\D/g, ''); n.value = t; if (!t) return; if (+t > 255) { n.value = 255; play('wrong'); tell(['The biggest number is 255. That is full brightness.', 'tip']); } to(+n.value / 255); }; }
$('#code').onblur = draw; $('#code').onfocus = e => e.target.select();
const bad = () => { $('#code').setAttribute('aria-invalid', 'true'); play('wrong'); tell(['Codes use only 0 to 9 and A to F. Try #FF8000.', 'tip']); };

// ---- buttons ----
$('#nav').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { play('page'); go(b.dataset.go); } };
$('#panel').onclick = e => {
  const b = e.target.closest('button'), d = b?.dataset, q = K(); if (!b) return; endTale(); up(); demo.stop();
  if (d.tab) { tab = d.tab; guide.fresh = false; play('tap'); panel(); $(`#tabs [data-tab=${tab}]`).focus({ preventScroll: true }); }
  else if (d.pick) choose(+d.pick);
  else if (d.card) { M.cards[page.id] = clamp(cardNo() + +d.card, 0, CARDS[page.id].length - 1); guide.fresh = false; play('page'); panel(); save(); ($(`#foot [data-card="${d.card}"]:not(:disabled)`) || $('#foot .turn:not(:disabled)')).focus({ preventScroll: true }); }
  else if (d.photo) { M.photo = d.photo == '1'; play('tap'); panel(); save(); $(`[data-photo="${d.photo}"]`).focus({ preventScroll: true }); }
  else if (d.do == 'photo') { play('tap'); $('#zoom').showModal(); }
  else if (d.do == 'set') { play('tap'); demo(); panel(); }
  else if (d.do == 'next' || d.q) { toQuestion(q.step + +(d.q || 1)); guide.fresh = false; play('page'); panel(); draw(); save(); $('#body .op button')?.focus({ preventScroll: true }); }
  else if (d.do == 'again') { play('tap'); M.kept[page.id] = fresh(page); if (page.id == 'paint') { WET.clear(); WET.wash(); } words = null; guide.fresh = false; panel(); draw(); save(); }
  else if (d.do == 'wipe') { q.rows = []; play('tap'); panel(); save(); }
  else if (d.do == 'learn') { tab = 'Science'; M.cards.award = 1; guide.fresh = false; play('page'); panel(); }
  else if (d.do == 'save' && page.sheet) { const s = S(), on = lit(s); if (ask(s)) return tell(prompt3(s)); if (!on.length) return tell(['It is dark in here! Turn on some lamps.', 'tip']); s.own.push({ j: s.jacket, l: [...new Set(on.map(q => q[0]))], c: hex(seen(s)), o: lookName(s) }); if (s.own.length > 20) s.own.shift(); play('tap'); panel(); $('#body tr:last-child').scrollIntoView({ block: 'center' }); save(); }
  else if (d.do == 'save') { if (hidden(S())) return tell(ready() ? ['First tell me what you see. Press one answer.', 'tip'] : ['This is one of my questions. Predict it first.', 'thinking']); const r = page.result(S()); if (typeof r == 'string') return tell([r, 'tip']); q.rows.push(r); if (q.rows.length > 40) q.rows.shift(); play('tap'); panel(); $('#body .tt tr:last-child')?.scrollIntoView({ block: 'nearest' }); save(); }
};
$('#panel').addEventListener('change', e => e.target.matches('input') && typed(e.target)); $('#panel').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.matches('input')) typed(e.target); });
$('#pull').onclick = () => { play('tap'); hide(!body.classList.contains('off')); }; $('#line').onclick = () => hide(false); $('#zoom').onclick = () => $('#zoom').close();
const mute = () => { $('#mute').setAttribute('aria-pressed', M.muted); $('#mute').textContent = M.muted ? 'Unmute Mr. Aruvi' : 'Mute Mr. Aruvi'; body.classList.toggle('quiet', M.muted); };
$('#mute').onclick = () => { M.muted = !M.muted; mute(); if (M.muted) { endTale(); up(); guide(); if (page.sheet) speak(0); } else tell(['I know you missed me!', 'hello']); save(); };
$('#sound').onclick = () => { M.sound = !M.sound; $('#sound').setAttribute('aria-pressed', M.sound); play('tap'); save(); };
$('#bar').onclick = () => { const f = body.classList.toggle('flat'); $('#bar').setAttribute('aria-label', f ? 'Show the top bar' : 'Hide the top bar'); $('#bar').setAttribute('aria-expanded', !f); size(); };
new ResizeObserver(size).observe($('#room')); mute(); $('#sound').setAttribute('aria-pressed', M.sound); hide(innerHeight < 480); go(location.hash.slice(1) || M.page);
