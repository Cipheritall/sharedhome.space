// Today's header: the villa from outside, as an architect's model. Each number is something you can see and tap.
import { LIGHT, SEASON, lookOf, settle, stage3d } from './stage3d.js';

export function home3d(canvas, layer, onTap) {
  const stage = stage3d(canvas);
  if (!stage) return null;
  const { gl, hex, place, mul, shape, draw, thing, PEOPLE, I } = stage;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const C = { stone: '#cfc3b1', wall: '#e9e3d9', dark: '#2a292d', black: '#19181b', walnut: '#5d4131', brass: '#c79a4b', marble: '#efece6' };

  let ground, land, seasonNow;
  function plant(name) {
    if (name === seasonNow) return;
    seasonNow = name;
    const S = SEASON[name];
    stage.drop([ground, land]);
    ground = shape(k => {
      k.box(10.9, 0.34, 7.2, S.lawn, { at: [0, -0.4, 0] }); k.box(11.1, 0.3, 7.4, C.dark, { at: [0, -0.66, 0], e: -0.3 });
      k.box(7.6, 0.05, 2.6, C.stone, { at: [0.4, -0.05, 0.3], e: -0.15 });
      for (let i = 0; i < 9; i++) k.box(0.8, 0.06, 0.62, i % 2 ? '#cbbeab' : '#d3c7b5', { at: [-3.05 + i * 0.86, -0.05, 1.2], e: -0.12 });
      for (let i = 0; i < 4; i++) k.box(0.95, 0.05, 0.3, C.stone, { at: [-3.4, -0.05, 1.75 + i * 0.44], e: -0.12 });
      for (const [x, z, w, d] of [[1.1, 1.62, 4.9, 0.1], [1.1, 3, 4.9, 0.1], [-1.3, 2.31, 0.1, 1.45], [3.5, 2.31, 0.1, 1.45]]) k.box(w, 0.07, d, C.stone, { at: [x, -0.05, z] });
    });
    land = shape(k => {
      // lower volume: stone ends, a long glazed front, a thin flat roof
      k.box(0.22, 1.5, 2.6, C.stone, { at: [-3.5, 0, -1.1] }); k.box(0.22, 1.5, 2.6, C.stone, { at: [3.9, 0, -1.1] }); k.box(7.4, 1.5, 0.14, C.wall, { at: [0.2, 0, -2.35] }); k.box(0.12, 1.5, 2.3, C.wall, { at: [0.2, 0, -1.2] });
      k.box(8, 0.13, 3.3, C.dark, { at: [0.2, 1.5, -0.95], e: -0.2 }); k.box(7.9, 0.03, 3.2, '#b9ae9d', { at: [0.2, 1.63, -0.95] });
      k.box(7.4, 0.02, 2.4, '#a98b69', { at: [0.2, 0, -1.15], e: -0.25 });
      // upper volume, set to one side and overhanging
      k.box(4.3, 1.25, 2.1, C.wall, { at: [-1.1, 1.66, -1.35] }); k.box(4.7, 0.12, 2.75, C.dark, { at: [-1.1, 2.91, -1.2], e: -0.2 }); k.box(4.6, 0.1, 2.6, C.dark, { at: [-1.1, 1.64, -1.1] });
      for (let i = 0; i < 17; i++) k.box(0.055, 1.2, 0.09, i % 2 ? C.walnut : '#6b4c39', { at: [-3.18 + i * 0.12, 1.7, -0.22] }); // walnut slats
      k.box(3.6, 0.03, 0.03, C.brass, { at: [2.2, 2.05, 0.6], e: -0.9 }); for (let i = 0; i < 7; i++) k.box(0.015, 0.42, 0.015, C.black, { at: [0.5 + i * 0.57, 1.64, 0.6] }); // roof terrace
      // a glimpse inside
      k.box(1.5, 0.3, 0.5, '#ece4d6', { at: [-1.9, 0.02, -1.7] }); k.box(1.5, 0.3, 0.14, '#ece4d6', { at: [-1.9, 0.25, -1.92] }); k.box(1.4, 0.42, 0.4, C.marble, { at: [2, 0.02, -1.6] }); k.box(1.2, 0.7, 0.03, '#5c2029', { at: [-1.9, 0.65, -2.26] }); k.box(2.6, 1.2, 0.05, '#22392f', { at: [2.1, 0.05, -2.25] });
      // letterbox, plinth, hedges, cypresses
      k.box(0.12, 0.72, 0.12, C.dark, { at: [-4.65, 0, 1.3] }); k.box(0.42, 0.28, 0.24, C.dark, { at: [-4.65, 0.72, 1.3], e: -0.35 }); k.box(0.26, 0.018, 0.02, C.brass, { at: [-4.65, 0.88, 1.43], e: -0.9 });
      k.box(0.72, 0.3, 0.72, C.marble, { at: [-2.25, -0.05, 2.5], e: -0.5 }); k.box(0.72, 0.4, 0.72, C.marble, { at: [4.35, -0.05, 2.4], e: -0.5 });
      for (const [x, z, w, d] of [[-4.6, -1.2, 0.5, 2.6], [4.85, -1, 0.5, 2.8]]) k.box(w, 0.5, d, S.leaf, { at: [x, -0.06, z] });
      for (const [x, z, h] of [[-5, -2.8, 2.3], [-4.35, -3, 2.7], [-3.75, -3.1, 2.2], [3.2, -3.05, 2.5], [3.9, -2.95, 2.9], [4.6, -2.9, 2.4]]) k.ball(0.31, S.leaf, { at: [x, h * 0.5, z], sy: h * 1.65, n: 14 });
      k.tube(0.07, 0.045, 0.75, '#7a6a58', { at: [4.75, -0.06, 1.05], rz: 0.1, n: 8 }); for (const [a, b, c, r] of [[-0.05, 0.98, 0, 0.36], [0.22, 0.86, 0.08, 0.26], [-0.3, 0.88, -0.05, 0.27]]) k.ball(r, '#7f8b72', { at: [4.7 + a, b, 1.05 + c], sy: 0.8, n: 12 });
    });
  }

  let S = { a: 0, b: 0, both: 0, done: 0, cheer: false, jar: 0, items: 0, bal: 0, mail: false, plans: [], time: 'day', season: 'summer', dim: 1 };
  const pane = shape(k => k.box(0.6, 1.36, 0.02, '#ffffff', { e: 0 })), frame = shape(k => { k.box(0.024, 1.42, 0.05, C.black); k.box(0.64, 0.024, 0.05, C.black, { at: [0.31, 1.39, 0] }); }), high = shape(k => k.box(1.02, 0.95, 0.02, '#ffffff')), slot = shape(k => { k.box(0.02, 0.2, 0.02, C.brass, { e: -0.9 }); k.box(0.02, 0.07, 0.12, C.brass, { at: [0, 0.13, 0.05], e: -0.9 }); });
  const panes = { a: Array(5).fill(0), b: Array(5).fill(0) }, ease = { jar: 0, tilt: 0, flag: 0, items: 0, cheer: 0, up: 0 }, folk = { a: { x: -2.35 }, b: { x: 2.1 } };
  const anchors = {}, picks = { jar: [4.35, 0.8, 2.4], scale: [-2.25, 0.8, 2.5], basket: [0.2, 0.3, 1.1], mail: [-4.65, 0.7, 1.3], both: [-0.4, 2.2, -0.2], plans: [1.1, 0, 2.3], a: [-1.7, 0.7, 0.2], b: [2.1, 0.7, 0.2] }, labels = new Map();
  let yaw = 0, pull = 0, drag = null, W = 0, H = 0, V = I, last = 0, time = 0, frameId = 0, live = false, eye = [0, 0, 0], sharp = 2, slow = 0;

  function camera() {
    [W, H] = stage.size(sharp);
    const px = Math.min(W / 11.4, H / 6.7), D = 24, pitch = 0.33, f = px * D, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    eye = [sy * cp * D, sp * D, cy * cp * D];
    const R = new Float32Array([cy, -sp * sy, cp * sy, 0, 0, cp, sp, 0, -sy, -sp * cy, cp * cy, 0, 0, 0, -D, 1]), mid = H - px * 2.75, n = 6, far = 60;
    V = mul(new Float32Array([(2 * f) / W, 0, 0, 0, 0, (2 * f) / H, 0, 0, 0, -(1 - (2 * mid) / H), (far + n) / (n - far), -1, 0, 0, (2 * far * n) / (n - far), 0]), R);
  }
  const project = ([x, y, z]) => { const w = V[3] * x + V[7] * y + V[11] * z + V[15]; return [((V[0] * x + V[4] * y + V[8] * z + V[12]) / w * 0.5 + 0.5) * W, (0.5 - (V[1] * x + V[5] * y + V[9] * z + V[13]) / w * 0.5) * H]; };

  function paint(now) {
    frameId = 0;
    const quiet = still.matches, dt = quiet ? 9 : Math.min(0.05, (now - last) / 1000 || 0.016);
    if (!quiet && now - last < 14) return next();
    if (!quiet && last && now - last < 400) { slow = Math.max(0, slow + (now - last > 50 ? 1 : -1)); if (slow > 24 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slow = 0; } } // fewer pixels on slow phones
    last = now; time += quiet ? 0 : dt;
    const to = (o, k, v, sp = 3) => { o[k] += (v - o[k]) * Math.min(1, dt * sp); }, wave = (s, p = 0) => (quiet ? 0 : Math.sin(time * s + p));
    if (!drag) pull += (0 - pull) * Math.min(1, dt * 1.8);
    yaw = pull + wave(0.16) * 0.09;
    camera(); plant(S.season);
    const T = LIGHT[S.time], dusk = S.time === 'evening' || S.time === 'night', solid = [], add = (m, M, o) => solid.push([m, M, o]), warm = hex(dusk ? '#ffd79c' : '#f5dcb4'), dark = hex(dusk ? '#1d2229' : '#5b6870');

    // the long window: one half each, a dark pane for every chore still open
    for (const [w, x0] of [['a', -3.35], ['b', 0.33]]) for (let i = 0; i < 5; i++) { to(panes[w], i, i < S[w] ? 0 : 1); const g = panes[w][i], x = x0 + i * 0.695 + 0.33; add(frame, place(x - 0.33, 0.03, 0.06)); add(pane, place(x, 0.05, 0.04), { tint: dark.map((v, j) => v + (warm[j] - v) * g), glow: g * (dusk ? 0.92 : 0.55), a: dusk ? 0.8 : 0.62 }); }
    add(frame, place(3.77, 0.03, 0.06));
    // upstairs is shared
    to(ease, 'up', S.both ? 0 : 1); for (let i = 0; i < 2; i++) add(high, place(-0.55 + i * 1.08, 1.82, -0.28), { tint: dark.map((v, j) => v + (warm[j] - v) * (S.both > i ? ease.up * 0.2 : 1)), glow: (S.both > i ? 0 : 1) * (dusk ? 0.92 : 0.5) });

    // the two of you by the pool, with a glass once the day is done
    to(ease, 'cheer', S.cheer ? 1 : 0, 2); for (const w of ['a', 'b']) { const s = w === 'a' ? -1 : 1, goal = S.cheer ? 0.4 + s * 0.36 : s < 0 ? -2.35 : 2.1; const d = goal - folk[w].x; folk[w].x += Math.sign(d) * Math.min(Math.abs(d), dt * 0.9); const walk = Math.abs(d) > 0.03 && !quiet ? 1 : 0; stage.person(add, w, lookOf(w, S.looks?.[w]), w === 'a' ? '#4a6fc4' : '#c0563f', place(folk[w].x, 0, 1.1, { ry: walk ? Math.sign(d) * 1.45 : -s * (S.cheer ? 0.75 : 0.35), s: 0.66 }), { t: quiet ? 0 : time + (s > 0 ? 2 : 0), walk, toast: S.cheer && !walk ? 1 : 0 }); }
    anchors.a = [-2.1, 1.62, 0.6]; anchors.b = [2.1, 1.62, 0.6]; anchors.both = [-0.1, 2.95, -0.2];

    // savings: a column of gold on its plinth
    to(ease, 'jar', S.jar || 0, 1.8); if (ease.jar > 0.01) add(thing.gold, place(4.35, 0.36, 2.4, { s: 0.8, sy: ease.jar * 1.1 })); anchors.jar = [4.35, 1.72, 2.4];
    // the scales lean towards whoever owes
    to(ease, 'tilt', S.bal ? Math.sign(S.bal) * -0.2 : 0, 2); const t2 = ease.tilt + wave(0.9) * 0.008, bx = -2.25, bz = 2.5, k = 0.62; add(thing.post, place(bx, 0.25, bz, { s: k })); add(thing.beam, place(bx, 0.25 + 1.23 * k, bz, { s: k, rz: t2 })); for (const [w, d] of [['a', -0.73], ['b', 0.73]]) { const x = bx + Math.cos(t2) * d * k, y = 0.25 + 1.23 * k + Math.sin(t2) * d * k - 0.62 * k; add(thing.pan, place(x, y, bz, { s: k })); add(thing.weight, place(x, y + 0.07 * k, bz, { s: k }), { tint: PEOPLE[w] }); } anchors.scale = [-2.25, -0.25, 3.1];
    // shopping bags by the door
    to(ease, 'items', Math.min(6, S.items), 4); for (let i = 0; i < 6; i++) { const s = Math.max(0, Math.min(1, ease.items - i)); if (s > 0.02) add(thing.bag, place(-0.35 + i * 0.27, 0, 0.62 + (i % 2) * 0.13, { s: s * 0.72, ry: Math.sin(i * 3) * 0.25 })); } anchors.basket = [0.35, 0.72, 0.8];
    // the letterbox
    to(ease, 'flag', S.mail ? 1 : 0, 5); add(slot, place(-4.42, 0.82, 1.3, { rz: (1 - ease.flag) * -1.5 })); if (ease.flag > 0.05) add(thing.letter, place(-4.65, 1.08 + wave(1.1) * 0.025, 1.34, { s: ease.flag * 0.75, ry: 0.15 })); anchors.mail = [-4.65, 1.6, 1.3];
    // a lantern on the water for each plan of the day
    S.plans.slice(0, 5).forEach((w, i) => add(thing.lantern, place(-0.7 + i * 0.88 + wave(0.4, i) * 0.05, -0.06 + wave(0.9, i * 2) * 0.012, 2.3 + (i % 2) * 0.26, { s: 0.85, ry: wave(0.3, i) * 0.4 }))); anchors.plans = [1.1, -0.05, 2.75];

    const lit = w => panes[w].reduce((a, b) => a + b, 0) / 5, n = T.lamp * 1.15, flick = quiet ? 1 : 0.95 + Math.sin(time * 7) * 0.05, gold = [1, 0.74, 0.44], lamps = [[-1.9, 0.9, -0.3, n * lit('a'), gold], [2.1, 0.9, -0.3, n * lit('b'), gold], [-1.6, 0.6, 0.9, n * 0.6 * lit('a'), gold], [2.1, 0.6, 0.9, n * 0.6 * lit('b'), gold], [-0.1, 2.3, 0.4, n * 0.6 * (S.both ? 0.2 : 1), gold], [1.1, 0.35, 2.4, S.plans.length ? n * 0.5 * flick : 0, gold], [4.3, 1.3, 3.1, n * 0.35, gold], [1.1, -0.2, 2.3, dusk ? 0.9 : 0.05, [0.35, 0.85, 0.9]]];
    stage.shine(T, [0, 0.8, 0], 7.2, [[land, I], [ground, I], ...solid]);
    stage.begin(V, T, { dim: S.dim, eye, time: quiet ? 2 : time, lamps, haze: S.haze });
    draw(ground, I); draw(land, I); for (const [m, M, o] of solid) if (!o?.a || o.a > 0.99) draw(m, M, o);
    draw(thing.pool, mul(place(1.1, -0.02, 2.31), new Float32Array([4.72, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1.3, 0, 0, 0, 0, 1])), { tint: hex(S.time === 'night' ? '#1f6f78' : dusk ? '#3f8b93' : '#6fb7bb'), sea: 1 });
    gl.depthMask(false); for (const [m, M, o] of solid) if (o?.a && o.a < 0.99) draw(m, M, o);
    draw(thing.glass, place(4.35, 0.35, 2.4, { s: 0.8, sy: 1.14 }), { a: 0.22 });
    const drops = SEASON[S.season].drop.map(hex); if (drops.length && !quiet) for (let i = 0; i < 26; i++) { const y = 4.2 - ((time * (0.25 + (i % 5) * 0.05) + i * 0.37) % 4.2); draw(thing.flake, place(((i * 37) % 104) / 10 - 5.2 + Math.sin(time * 0.6 + i) * 0.25, y, ((i * 53) % 66) / 10 - 3.3), { tint: drops[0], a: Math.min(1, y) * 0.8 }); }
    gl.depthMask(true);
    settle(labels, anchors, project, W, H, 46, quiet ? 1 : 0.18);
    if (!quiet || drag) next();
  }
  const next = () => { if (live && !frameId) frameId = requestAnimationFrame(paint); };

  // ---- turning and tapping ----
  const local = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: pull, moved: 0 }; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); pull = Math.max(-0.75, Math.min(0.75, drag.from - d / 190)); next(); });
  canvas.addEventListener('pointerup', e => {
    const moved = drag?.moved ?? 99; drag = null; next();
    if (moved > 8) return;
    const [x, y] = local(e); let best = null, near = 46;
    for (const [k, p] of Object.entries(picks)) { const q = project(p), d = Math.hypot(q[0] - x, q[1] - y); if (d < near && (k !== 'plans' || S.plans.length) && (k !== 'both' || S.both)) { near = d; best = k; } }
    if (best) onTap(best);
  });
  canvas.addEventListener('pointercancel', () => { drag = null; next(); });
  new ResizeObserver(next).observe(canvas);
  still.addEventListener?.('change', next);
  let seen = true, wanted = false;
  const run = () => { live = wanted && seen && !document.hidden; if (live) next(); else if (frameId) { cancelAnimationFrame(frameId); frameId = 0; } };
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);

  return {
    show(on) { wanted = on; run(); },
    // `tags` holds the labels: { key, html, attrs }. Existing ones are kept so focus is not lost.
    update(state, tags) {
      S = { ...S, ...state };
      const keep = new Set(tags.map(t => t.key));
      for (const [k, el] of labels) if (!keep.has(k)) { el.remove(); labels.delete(k); }
      for (const t of tags) {
        let el = labels.get(t.key);
        if (!el) { el = document.createElement('button'); labels.set(t.key, el); layer.append(el); }
        for (const [k, v] of Object.entries({ class: 'tag', ...t.attrs })) if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v);
        if (el._h !== t.html) { el.innerHTML = el._h = t.html; el._w = 0; }
      }
      next();
    },
    onLost(f) { canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); live = wanted = false; f(); }); },
  };
}
