{
  // The menu closes when you press elsewhere or Escape
  const menu = document.querySelector('.menu');
  addEventListener('click', e => { if (!menu.contains(e.target) || e.target.closest('.menu a')) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });
  // The expense calculator
  const f = document.getElementById('split');
  if (f) {
    const T = JSON.parse(document.getElementById('split-words').textContent), v = i => Math.max(0, +document.getElementById(i).value || 0), n = x => Math.round(x).toLocaleString(T.locale, { useGrouping: 'always' });
    const draw = () => {
      const a = v('s-a'), b = v('s-b'), c = v('s-c'), sum = a + b, p = sum ? a / sum : 0.5, pct = Math.round(p * 100);
      const even = Math.min(c, Math.max(0, a - (sum - c) / 2));
      const rows = [[T.half, c / 2], [T.income.replace('{p}', `${pct}/${100 - pct}`), c * p], [T.left, even]];
      document.getElementById('s-out').innerHTML = rows.map(([t, x]) => `<tr><td>${t}</td>${[x, c - x, a - x, b - c + x].map(y => `<td>${n(y)}</td>`).join('')}</tr>`).join('');
      document.getElementById('s-note').textContent = c > sum ? T.over : rows.some(([, x]) => a - x < -0.5 || b - c + x < -0.5) ? T.minus : c < Math.abs(a - b) ? T.gap : '';
    };
    f.addEventListener('input', draw); f.addEventListener('submit', e => e.preventDefault()); draw();
  }
  // Visit counting: asked first, kept 6 months. The tag in <head> (build.js) reads the choice as the page opens, so a change reloads the page.
  const ask = document.getElementById('ask'), KEY = 'cookie-choice', bare = h => h.replace(/^www\./, ''), here = bare(location.hostname) === bare(ask.dataset.host);
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < 182 * 864e5 ? c.ok : null; } catch { return null; } };
  const erase = () => document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(n => { for (const d of ['', location.hostname, '.' + location.hostname, '.' + location.hostname.replace(/^www\./, '')]) document.cookie = `${n}=; Max-Age=0; path=/${d && '; domain=' + d}`; });
  addEventListener('click', e => {
    const ok = e.target.closest('[data-ok]')?.dataset.ok;
    if (e.target.closest('[data-cookies]')) { ask.hidden = false; ask.firstElementChild.focus(); }
    if (!ok) return;
    ask.hidden = true;
    try { localStorage.setItem(KEY, JSON.stringify({ ok, at: Date.now() })); } catch {}
    if (ok === 'no') erase();
    if (here && (ok === 'yes') !== !!window.counting) location.reload();
  });
  if (here) { const c = read(); if (c !== 'yes') { erase(); ask.hidden = c === 'no'; } }
}
