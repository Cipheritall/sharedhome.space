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
const eur = n => '€' + n.toLocaleString('en-GB');
const DEMO = {
  chores() {
    const open = all('[name=chore]:not(:checked)', form('chores')), of = w => open.filter(i => i.dataset.who === w).length, n = open.length;
    Object.assign(state, { a: of('a'), b: of('b'), both: of('both'), cheer: !n });
    say('chores', n > 1 ? `${n} chores. I would begin with the shortest. It gives an impression of momentum.` : n ? 'One thing left. After that, I have no further objection to the sofa.' : 'Everything is done. I have taken the liberty of being proud of you both.');
  },
  savings() {
    const m = +form('savings').monthly.value, left = 1800 - saved, p = Math.round(saved / 18), when = new Date(); when.setDate(1); when.setMonth(when.getMonth() + Math.ceil(left / m));
    state.jar = saved / 1800;
    $('d-saved').textContent = eur(saved); $('d-month').textContent = eur(m); $('d-bar').style.width = p + '%';
    $('d-ready').textContent = left ? `Ready in ${when.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}` : 'Ready to buy';
    const b = form('savings').querySelector('.act'); b.disabled = !left; b.textContent = left ? `Set aside ${eur(Math.min(m, left))}` : 'All set aside';
    say('savings', left ? `${p}% towards “New sofa”. One might almost begin to choose the colour.` : '“New sofa” is fully funded. The rest is merely a matter of taste.');
  },
  advances() {
    const on = picked('advances').map(i => i.value), bal = (on.includes('0') ? 70 : 0) - (on.includes('1') ? 110 : 0); state.bal = bal;
    $('d-owes').textContent = bal > 0 ? `Nathan owes Adeline ${eur(bal)}` : bal ? `Adeline owes Nathan ${eur(-bal)}` : 'Nobody owes anything';
    form('advances').querySelector('.act').disabled = !bal;
    say('advances', bal > 0 ? `${eur(bal)} are due from Nathan. A gentle word usually suffices. I can also cough.` : bal ? `${eur(-bal)} to return to Nathan. Elegance lies in doing it before being asked.` : 'The accounts balance perfectly. I looked for a mistake, out of respect.');
  },
  plans() {
    const on = picked('plans'); state.plans = on.map(() => 'both');
    say('plans', on.length ? `Today, “${label(on.at(-1))}”. The house will manage without you. It always says so, at least.` : 'Nothing in the diary. The pool is at twenty-eight degrees. Draw your own conclusions.');
  },
  shopping() {
    const on = picked('shopping'); state.items = on.length;
    say('shopping', on.length > 4 ? `${on.length} items. That is no longer shopping, that is logistics.` : on.length ? `${on.length} to buy, including “${label(on[0])}”. The cellar, I am pleased to say, wants for nothing.` : 'The pantry is complete. I went in twice, simply to look at it.');
  },
  notes() {
    const on = picked('notes'); state.mail = on.length > 0;
    if (on.length) say('notes', 'Your note is in the letterbox. The seal is intact. My curiosity, less so.');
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
  want = +!want; $('lights').setAttribute('aria-pressed', !!want); poster.src = want ? poster.dataset.day : night;
  if (calm.matches || !house) light(want); else if (!turning) { turning = performance.now(); requestAnimationFrame(turn); }
};

// ---- the house ----
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, BAG = icon('<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>'), CAL = icon('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'), HEART = icon('<path style="fill:#e8452c;stroke:#e8452c" d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11Z"/>');
function push() {
  if (!house) return;
  const s = state, tag = (key, html, name, cls = '') => ({ key, html, attrs: { type: 'button', 'data-key': key, 'aria-label': name, class: cls } });
  const tags = [tag('a', `<i></i>Adeline <b>${s.a}</b>`, `Adeline, chores left: ${s.a}`, 'a'), tag('b', `<i></i>Nathan <b>${s.b}</b>`, `Nathan, chores left: ${s.b}`, 'b'), tag('jar', `<b>${Math.round(s.jar * 100)} %</b>`, 'Savings')];
  if (s.both) tags.push(tag('both', `<i></i>Either <b>${s.both}</b>`, `Either of you, chores left: ${s.both}`));
  if (s.items) tags.push(tag('basket', `${BAG}<b>${s.items}</b>`, `To buy: ${s.items}`));
  if (s.bal) tags.push(tag('scale', `<b>${eur(Math.abs(s.bal))}</b>`, 'Advances'));
  if (s.plans.length) tags.push(tag('plans', `${CAL}<b>${s.plans.length}</b>`, `Plans today: ${s.plans.length}`));
  if (s.mail) tags.push(tag('mail', HEART, 'A note'));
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
