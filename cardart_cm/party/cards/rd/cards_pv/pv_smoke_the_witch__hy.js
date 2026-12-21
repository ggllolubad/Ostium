'use strict';
// Smoke the Witch. REACH-IN (2/2): reversed; he is cut by the right edge so the smoke and the caster own the card.
// Chain: he lays another green bough on -> a side-on bundle of green wood, leaves still on it, sap boiling out of the cut
// ends -> the coals it lies on -> a heavy smoke rolls off it, over the caster's head and round its shoulders -> the caster
// is doubled in it, its sleeve to its mouth.
// 3D: bundle ~1.1 m long across the foreground, cut ends toward us at its left; the smoke drifts left (away from him),
// passing behind and over the caster, a few wisps in front below its eyes. Fire side = the coals: warm bellies, cold crowns.
// Layers: floor -> back smoke -> caster + sleeve -> front smoke -> coals -> bundle -> leaves, sap -> him -> bough -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_smoke_the_witch', { land: [640, 540] }), r = A.rng11(5), fire = [650, 560];
  S.floorFade(C, 470, { col: '#2a2019', op: 0.92, band: 110 });
  // ---- the smoke behind and over the caster
  const lob = []; const run = (pts, n, r0, r1, jit) => { const q = A.curve(pts, n); q.forEach((p, i) => { const t = i / n; lob.push([p[0] + (r() - 0.5) * jit * (0.4 + t), p[1] + (r() - 0.5) * jit * (0.4 + t), (r0 + (r1 - r0) * t) * (0.8 + r() * 0.4), r()]); }); };
  run([[700, 500], [680, 380], [610, 250], [470, 140], [300, 80], [120, 90], [-30, 60]], 20, 58, 112, 70);
  run([[590, 500], [560, 400], [500, 290], [390, 190], [250, 130], [90, 170], [-40, 200]], 18, 52, 104, 60);
  run([[760, 500], [760, 390], [700, 250], [600, 130], [470, 40], [300, 0]], 13, 46, 84, 56);
  run([[300, 150], [190, 170], [110, 260], [80, 380], [60, 500]], 12, 74, 50, 46);
  lob.sort((a, b) => a[1] - b[1]);
  A.smokeMass(C, lob, { fire, reach: 520, warm: '#f09040' });
  A.halo(C, [640, 470], 330, 0.75, '#f08a34');
  // ---- the caster, doubled, turned to the fire, sleeve to its mouth
  Object.assign(hy.FOE_POSES, { pv_cough: { lean: 22, head: 36, squash: 0.92 } });
  const h = 560, k = h / 600; C.raw('<ellipse cx="300" cy="606" rx="150" ry="18" fill="#000" opacity="0.55" filter="url(#soft)"/>');
  const F = A.darkFoe(C, 'pv_cough', { at: [276, 640], h, flip: true }, { rim: '#d8935a', op: 0.7 });
  { const cid = 'cg' + C.id_(), O = K.smooth(F.outline, true, 0.75); C.def(`<clipPath id="${cid}"><path d="${O}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><ellipse cx="450" cy="520" rx="110" ry="190" fill="#ff8a30" opacity="0.3" filter="url(#soft2)"/>`);
    for (const [x, y, b] of [[330, 330, -20], [290, 340, -34], [370, 360, -6]]) C.raw(`<path d="M${x},${y}Q${x + b},${y + 130} ${x + b * 1.2},640" stroke="#000" stroke-width="10" fill="none" opacity="0.5"/><path d="M${x + 7},${y}Q${x + b + 7},${y + 130} ${x + b * 1.2 + 7},640" stroke="#b06c30" stroke-width="2.4" fill="none" opacity="0.4"/>`); C.raw('</g>'); }
  const m = [F.head[0] + 26, F.head[1] + 46];
  A.sleeve(C, [F.shoulder[0] - 60, F.shoulder[1] + 30], [F.shoulder[0] + 26, F.shoulder[1] + 124], [m[0] + 2, m[1] + 34], k * 1.05, { rim: '#d8935a', op: 0.75, drop: 0, flip: true });
  // the smoke rolling round its shoulders in front, low, clear of its eyes
  A.smokeMass(C, [[70, 360, 80, 0.3], [120, 310, 66, 0.6], [170, 280, 48, 0.5], [90, 430, 74, 0.4], [150, 380, 56, 0.6], [110, 500, 70, 0.3], [60, 560, 70, 0.2], [570, 480, 50, 0.6], [540, 440, 46, 0.4], [610, 440, 56, 0.7], [680, 440, 56, 0.6], [740, 450, 50, 0.5]], { fire, reach: 430, op: 0.6, warm: '#f09040' });
  // ---- the coals and the green-wood bundle
  A.halo(C, [650, 580], 330, 0.8); A.coalBed(C, [650, 594], 520, 40, { seed: 6, size: 17 });
  const logs = [[[486, 490], [812, 476], 25], [[516, 464], [842, 458], 21], [[462, 522], [806, 514], 29], [[500, 438], [800, 434], 17], [[498, 548], [856, 538], 27]];
  const bark = [{ base: '#55573a', dark: '#1c1e12', lite: '#8c8e62', edge: '#c0be8a' }, { base: '#5e5236', dark: '#1e180e', lite: '#94865a', edge: '#c8b884' }];
  logs.sort((a, b) => a[0][1] - b[0][1]).forEach(([a, b, w], i) => { const mid = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * 3 + i) * 5];
    A.fbar(C, [mid(0), mid(0.25), mid(0.5), mid(0.75), mid(1)], [w, w * 0.98, w * 0.94, w * 0.86, w * 0.7], { pal: bark[i % 2], t: 5, grain: 9, dents: 3, seed: i + 2 });
    for (let j = 0; j < 3; j++) { const q = mid(0.15 + r() * 0.7); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="4" ry="2.4" fill="#17180e" stroke="#a4a274" stroke-width="1"/>`); }
    // the cut end: pale wet wood on a slant, sap boiling out and running
    const e = mid(0); C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1] + 2)}" rx="${f(w * 0.3)}" ry="${f(w * 0.56)}" fill="#cdbb84" stroke="${INK}" stroke-width="2.4"/><path d="M${f(e[0] - w * 0.12)},${f(e[1] - w * 0.3)}Q${f(e[0] + w * 0.14)},${f(e[1])} ${f(e[0] - w * 0.08)},${f(e[1] + w * 0.36)}" stroke="#8a7644" stroke-width="1.4" fill="none"/>`);
    for (let j = 0; j < 4; j++) C.raw(`<circle cx="${f(e[0] - w * 0.2 + r() * w * 0.4)}" cy="${f(e[1] + w * (0.1 + r() * 0.5))}" r="${f(1.6 + r() * 2.4)}" fill="#f6eec4" stroke="#8a7a44" stroke-width="0.8"/>`);
    if (i % 2) C.raw(`<path d="M${f(e[0] - 2)},${f(e[1] + w * 0.5)}q-2,8 0,14" stroke="#efe2a4" stroke-width="3" stroke-linecap="round" fill="none"/>`);
    A.steamSoft(C, [[e[0] - 6, e[1]], [e[0] - 26 - r() * 12, e[1] - 10], [e[0] - 44 - r() * 16, e[1] - 30]], 5, { op: 0.2, curls: 0, seed: i + 1 }); });
  for (const x of [566, 734]) { S.rope(C, [[x + 2, 430], [x - 8, 470], [x - 11, 520], [x - 6, 560]], 8); }
  // leaves, still on their twigs: green, scorching brown at the tips, hanging every way
  const leaf = (p, a, L, w, c) => P.at(C, p, a, 1, C2 => { const cc = ['#4f6a34', '#5f7a3a', '#48602f', '#7a6a34'][c]; C2.cel(`M0,0C${L * 0.25},${-w} ${L * 0.7},${-w * 0.9} ${L},${-w * 0.1}C${L * 0.72},${w * 0.7} ${L * 0.25},${w * 0.8} 0,0Z`, cc, { w: 2.2, tone: 0.2, hatch: 0, rough: false, shadow: `M0,0L${L},0L${L},${w * 2}L0,${w * 2}Z` }); C2.raw(`<path d="M0,0Q${L * 0.5},${-w * 0.15} ${L * 0.94},${-w * 0.08}M${L * 0.3},-1L${L * 0.44},${-w * 0.5}M${L * 0.5},-2L${L * 0.64},${-w * 0.5}M${L * 0.36},0L${L * 0.5},${w * 0.42}" stroke="#a8b878" stroke-width="1.2" fill="none" opacity="0.8"/>`); });
  const spray = (o, a, L, n, sd) => { const q = A.rng11(sd), u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; C.raw(`<path d="M${f(o[0])},${f(o[1])}l${f(u[0] * L)},${f(u[1] * L)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${f(o[0])},${f(o[1])}l${f(u[0] * L)},${f(u[1] * L)}" stroke="#6a6a42" stroke-width="3" stroke-linecap="round"/>`);
    for (let i = 0; i < n; i++) { const t = 0.25 + 0.75 * i / (n - 1), sg = i % 2 ? 1 : -1; leaf([o[0] + u[0] * L * t, o[1] + u[1] * L * t], a + sg * (i === n - 1 ? 4 : 44 + q() * 22), 30 + q() * 16, 9 + q() * 4, Math.floor(q() * 4)); } };
  spray([800, 456], -34, 70, 6, 3); spray([806, 516], 4, 76, 6, 9); spray([842, 540], 24, 52, 5, 4); spray([640, 438], -62, 46, 5, 7); spray([540, 444], -128, 42, 5, 2);
  for (const [x, y, s] of [[592, 588, 26], [660, 592, 34], [736, 586, 28]]) A.flames(C, [0, 1, 2].map(i => ({ b: [x + (i - 1) * 11, y], a: -92 + (i - 1) * 10, L: s * (0.8 + r() * 0.5), w: 13, s: 5, ph: r() * 6 })), { core: 0.8 });
  // ---- him, cut by the edge, laying on another bough
  const s = 0.98, o = { at: [1064, 398], scale: s, mirror: true, skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] };
  const Q = A.reach(C, {}, 'n', [924, 398], o), Qf = A.reach(C, Q.pose, 'f', [1030, 410], o), R = A.hero(C, Qf.pose, o);
  const p = R.fist('n'), an = 128, u = [Math.cos(an * Math.PI / 180), Math.sin(an * Math.PI / 180)], B = t => [p[0] + u[0] * t, p[1] + u[1] * t];
  A.fbar(C, [B(-56), B(0), B(60)], [15, 14, 11], { pal: bark[0], t: 4, grain: 4, seed: 8 }); C.raw(`<ellipse cx="${f(B(-56)[0])}" cy="${f(B(-56)[1])}" rx="8" ry="5" transform="rotate(38 ${f(B(-56)[0])} ${f(B(-56)[1])})" fill="#cdbb84" stroke="${INK}" stroke-width="2"/>`);
  spray(B(30), an, 96, 9, 12); spray(B(44), an - 30, 56, 5, 14); spray(B(50), an + 28, 56, 5, 15);
  // the rig's cape corner stands out as a horn over the bent elbow at this crop: masked off softly
  { const e = R.J('forearm_n'); C.def(`<mask id="hrn" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><ellipse cx="962" cy="246" rx="20" ry="26" fill="#000" filter="url(#soft)"/></mask>`); C.raw('<g mask="url(#hrn)">'); R.put(); C.raw('</g>'); A.log('smoke elbow', e.map(Math.round)); }
  A.log('pv_smoke_the_witch', 'd ' + Q.d.toFixed(1) + ' ' + Qf.d.toFixed(1) + ' fist ' + p.map(Math.round));
  for (const [x, y, e] of [[600, 540, 2.4], [700, 430, 2], [560, 400, 1.8], [640, 350, 2.2], [500, 330, 1.6]]) A.fleck(C, [x, y], e, [-0.3, -1], 3);
  return C.svg();
};
