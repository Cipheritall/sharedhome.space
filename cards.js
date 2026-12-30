// The small demos under the 3D house. Each card changes something you can see on the house; `on` names the labels that lead to it.
// The words are in lang/, and what the demos do is in static/demo.js.
const pick = (type, name, list, on = []) => `<div class="picks">${list.map((t, i) => `<label><input type="${type}" name="${name}" value="${i}"${on.includes(i) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const chore = (t, who, cls, when) => `<label class="chore"><input type="checkbox" name="chore" data-who="${cls}"><span><b>${t}</b><small>${when}</small></span><i class="${cls}" title="${who}">${cls === 'both' ? '' : who[0]}</i></label>`;
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);

export function cards(L, eur) {
  const c = L.cards, v = L.live;
  return [
    { id: 'chores', on: 'a b both', title: c.chores, say: fill(v.many, { n: 3 }), demo: chore(c.bins, 'Adeline', 'a', c.weekly) + chore(c.sheets, 'Nathan', 'b', c.turns) + chore(c.plants, c.either, 'both', c.weekly) },
    { id: 'savings', on: 'jar', title: c.savings, say: fill(v.mid, { p: L.code === 'en' ? '50%' : '50 %' }), demo: `<div class="goal"><b>${c.sofa}</b><span><b id="d-saved">${eur(900)}</b> ${c.of} ${eur(1800)}</span></div><div class="bar"><i id="d-bar" style="width:50%"></i></div><label class="range"><span>${c.month} <b id="d-month">${eur(150)}</b></span><input type="range" name="monthly" min="50" max="450" step="50" value="150"></label><p id="d-ready">${c.ready6}</p><button type="button" class="act" data-do="save">${fill(v.put, { m: eur(150) })}</button>` },
    { id: 'advances', on: 'scale', title: c.advances, say: fill(v.owed, { m: eur(70), o: 'Nathan' }), demo: `<p class="q" id="d-owes">${fill(v.owes, { a: 'Nathan', b: 'Adeline', m: eur(70) })}</p>${pick('checkbox', 'paid', c.paid.map(t => fill(t, { 140: eur(140), 220: eur(220) })), [0])}<button type="button" class="act" data-do="settle">${c.settle}</button>` },
    { id: 'plans', on: 'plans', title: c.plans, say: fill(v.plan, { t: c.plan[1] }), demo: `<p class="q">${c.plansQ}</p>${pick('checkbox', 'plan', c.plan, [1])}` },
    { id: 'shopping', on: 'basket', title: c.shopping, say: fill(v.some, { n: 3, t: c.item[0] }), demo: `<p class="q">${c.shoppingQ}</p>${pick('checkbox', 'item', c.item, [0, 1, 2])}` },
    { id: 'notes', on: 'mail', title: c.notes, say: v.noNote, demo: `<p class="q">${c.notesQ}</p>${pick('radio', 'note', c.note)}` },
  ];
}
