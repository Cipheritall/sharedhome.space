{
  // The expense calculator
  const f = document.getElementById('split');
  if (f) {
    const v = i => Math.max(0, +document.getElementById(i).value || 0), n = x => Math.round(x).toLocaleString('en-GB');
    const draw = () => {
      const a = v('s-a'), b = v('s-b'), c = v('s-c'), sum = a + b, p = sum ? a / sum : 0.5, pct = Math.round(p * 100);
      const even = Math.min(c, Math.max(0, a - (sum - c) / 2));
      const rows = [['Half each', c / 2], [`By income (${pct}/${100 - pct})`, c * p], ['Equal left over', even]];
      document.getElementById('s-out').innerHTML = rows.map(([t, x]) => `<tr><td>${t}</td>${[x, c - x, a - x, b - c + x].map(y => `<td>${n(y)}</td>`).join('')}</tr>`).join('');
      document.getElementById('s-note').textContent = c > sum ? 'Shared costs are higher than your two incomes together.' : rows.some(([, x]) => a - x < -0.5 || b - c + x < -0.5) ? 'A minus sign means that person would pay more than they earn.' : c < Math.abs(a - b) ? 'The gap between your incomes is larger than the shared costs, so equal money left over isn’t reachable through shared costs alone.' : '';
    };
    f.addEventListener('input', draw); f.addEventListener('submit', e => e.preventDefault()); draw();
  }
}
