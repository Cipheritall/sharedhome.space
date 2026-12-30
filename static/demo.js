// The small house from the app's Today screen, and the cards under it that change it.
import { LIGHT } from './house/stage3d.js';
import { home3d } from './house/home3d.js';

const $ = i => document.getElementById(i), all = (q, e = document) => [...e.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), strip = $('strip'), poster = $('poster'), cards = all('.card');
const state = { a: 1, b: 1, both: 1, cheer: false, jar: 0.5, items: 3, bal: 70, mail: false, plans: ['both'], season: 'summer', dim: 1 };
let house = null, saved = 900;

// ---- what the cards do ----
const form = id => document.querySelector(`#${id} form`), picked = id => all('.picks :checked', form(id)), label = i => i.nextElementSibling.textContent;
const say = (id, text) => { const p = document.querySelector(`#${id} .butler`); if (p.textContent !== text) p.textContent = text; };
const T = JSON.parse($('words').textContent), put = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const eur = n => n.toLocaleString(T.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }), pct = p => p + (T.space ? '\u00a0%' : '%');
const DEMO = {
  chores() {
    const open = all('[name=chore]:not(:checked)', form('chores')), of = w => open.filter(i => i.dataset.who === w).length, n = open.length;
    Object.assign(state, { a: of('a'), b: of('b'), both: of('both'), cheer: !n });
    say('chores', n > 1 ? put(T.many, { n }) : n ? T.one : T.none);
  },
  savings() {
    const m = +form('savings').monthly.value, left = 1800 - saved, p = Math.round(saved / 18), when = new Date(); when.setDate(1); when.setMonth(when.getMonth() + Math.ceil(left / m));
    state.jar = saved / 1800;
    $('d-saved').textContent = eur(saved); $('d-month').textContent = eur(m); $('d-bar').style.width = p + '%';
    $('d-ready').textContent = left ? put(T.ready, { t: when.toLocaleDateString(T.locale, { month: 'long', year: 'numeric' }) }) : T.buy;
    const b = form('savings').querySelector('.act'); b.disabled = !left; b.textContent = left ? put(T.put, { m: eur(Math.min(m, left)) }) : T.full;
    say('savings', left ? put(T.mid, { p: pct(p) }) : T.funded);
  },
  advances() {
    const on = picked('advances').map(i => i.value), bal = (on.includes('0') ? 70 : 0) - (on.includes('1') ? 110 : 0), m = eur(Math.abs(bal)); state.bal = bal;
    $('d-owes').textContent = bal ? put(T.owes, bal > 0 ? { a: 'Nathan', b: 'Adeline', m } : { a: 'Adeline', b: 'Nathan', m }) : T.even;
    form('advances').querySelector('.act').disabled = !bal;
    say('advances', bal ? put(bal > 0 ? T.owed : T.owe, { m, o: 'Nathan' }) : T.balanced);
  },
  plans() {
    const on = picked('plans'); state.plans = on.map(() => 'both');
    say('plans', on.length ? put(T.plan, { t: label(on.at(-1)) }) : T.noPlan);
  },
  shopping() {
    const on = picked('shopping'), n = on.length; state.items = n;
    say('shopping', n > 4 ? put(T.lots, { n }) : n ? put(T.some, { n, t: label(on[0]) }) : T.bought);
  },
  notes() {
    const on = picked('notes'); state.mail = on.length > 0;
    if (on.length) say('notes', T.note);
  },
};
const DO = { save() { saved = Math.min(1800, saved + +form('savings').monthly.value); }, settle() { picked('advances').forEach(i => { i.checked = false; }); } };
for (const id in DEMO) {
  const f = form(id), run = () => { DEMO[id](); push(); };
  f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('click', e => { const d = e.target.closest('[data-do]')?.dataset.do; if (d) { DO[d](); run(); } });
  DEMO[id]();
}

// ---- the row of cards ----
const glide = () => (calm.matches ? 'auto' : 'smooth'), [back, more] = all('[data-turn]');
function ends() { back.disabled = strip.scrollLeft < 8; more.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 8; back.parentElement.hidden = strip.scrollWidth <= strip.clientWidth + 8; }
const slide = n => strip.scrollBy({ left: n * (cards[1].offsetLeft - cards[0].offsetLeft) * Math.max(1, Math.floor(strip.clientWidth / cards[0].offsetWidth)), behavior: glide() });
all('[data-turn]').forEach(b => { b.onclick = () => slide(+b.dataset.turn); });
strip.addEventListener('keydown', e => { if (e.target === strip && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); slide(e.key === 'ArrowLeft' ? -1 : 1); } });
strip.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
// A label on the house, or the thing it points at, brings its card into view.
function show(key) {
  const c = cards.find(x => x.dataset.on.split(' ').includes(key)); if (!c) return;
  strip.scrollTo({ left: c.offsetLeft - cards[0].offsetLeft, behavior: glide() });
  const low = c.getBoundingClientRect().bottom - innerHeight + 16; if (low > 0) scrollBy({ top: Math.min(low, $('gl').getBoundingClientRect().top), behavior: glide() });
  cards.forEach(x => x.classList.toggle('lit', x === c)); clearTimeout(show.t); show.t = setTimeout(() => c.classList.remove('lit'), 1800);
}
$('tags').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) show(b.dataset.key); });

// ---- light: night and day blend into each other ----
const FROM = structuredClone({ night: LIGHT.night, day: LIGHT.day }), blend = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
let day = 0, want = 0, turning = 0;
function light(k) { day = k; for (const p in FROM.night) LIGHT.night[p] = LIGHT.day[p] = blend(FROM.night[p], FROM.day[p], k); push(); }
function turn(now) { const d = Math.min(0.05, (now - turning) / 1000) * 1.4; turning = now; light(want ? Math.min(1, day + d) : Math.max(0, day - d)); if (day !== want) requestAnimationFrame(turn); else turning = 0; }
const night = poster.src;
$('lights').hidden = false;
$('lights').onclick = () => {
  want = +!want; $('lights').setAttribute('aria-pressed', !!want); poster.removeAttribute('srcset'); poster.src = want ? poster.dataset.day : night;
  if (calm.matches || !house) light(want); else if (!turning) { turning = performance.now(); requestAnimationFrame(turn); }
};

// ---- the house ----
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, BAG = icon('<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>'), CAL = icon('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'), HEART = icon('<path style="fill:#e8452c;stroke:#e8452c" d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11Z"/>');
function push() {
  if (!house) return;
  const s = state, tag = (key, html, name, cls = '') => ({ key, html, attrs: { type: 'button', 'data-key': key, 'aria-label': name, class: cls } });
  const who = (k, name, cls) => tag(k, `<i></i>${name} <b>${s[k]}</b>`, put(T.left, { t: name, n: s[k] }), cls);
  const tags = [who('a', 'Adeline', 'a'), who('b', 'Nathan', 'b'), tag('jar', `<b>${pct(Math.round(s.jar * 100))}</b>`, T.savings)];
  if (s.both) tags.push(who('both', T.either));
  if (s.items) tags.push(tag('basket', `${BAG}<b>${s.items}</b>`, put(T.toBuy, { n: s.items })));
  if (s.bal) tags.push(tag('scale', `<b>${eur(Math.abs(s.bal))}</b>`, T.advances));
  if (s.plans.length) tags.push(tag('plans', `${CAL}<b>${s.plans.length}</b>`, put(T.plans, { n: s.plans.length })));
  if (s.mail) tags.push(tag('mail', HEART, T.aNote));
  house.update({ ...s, time: day > 0.5 ? 'day' : 'night' }, tags);
}
function open() {
  try { house = home3d($('gl'), $('tags'), show); } catch (e) { console.warn(e); }
  if (!house) return; // the picture stays
  const model = document.querySelector('.model');
  house.onLost(() => { house = null; model.classList.remove('live'); $('tags').textContent = ''; });
  light(want); house.show(true);
  requestAnimationFrame(() => requestAnimationFrame(() => model.classList.add('live')));
}
const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 60)))(open, { timeout: 1200 });
if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
