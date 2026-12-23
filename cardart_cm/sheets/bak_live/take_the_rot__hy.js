'use strict';
// Drawing Salve. Chain: the Duelist lies on the floor, sick with every ailment the company carries: the rot spreads
// over his chest in violet veins -> the Hexweaver bends over him and presses her drawing salve flat on his chest with
// her near fist -> the salve draws it: the rot wells up into the poultice from underneath, staining it violet -> and
// comes out of it into her: the same violet veins climb her own forearm from the fist toward the elbow (move every ailment onto yourself).
// Anchor: the Duelist's chest (the rig's torso joints, lying: the whole figure turned onto its back). The salve
// (trace/hx__take_the_rot.json: body, c) is pinned lying flat on the top of his chest (squashed, a thing seen lying from
// the side and a little above), its centre on the chest's upper outline; her near fist is solved onto the salve's
// middle; the stain in the salve is clipped to its traced outline, the veins on her to her forearm's real outline
// (X.forearm).
// Layers: hero (she stands behind him) -> floor shadow -> Duelist -> salve -> the rot in it, beads at its edge -> veins on her
// forearm -> both her fists again (near on the salve, far on his brow).
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), CK = require('../../card_kit'), { hy, f } = K, { rigFig } = require('../rig');
const ROTV = { dark: '#3a1650', mid: '#7a3aa0', lite: '#c79ae6' };
// violet veins of rot branching out from a point p toward dir (degrees), as brushwork: tapering strokes, dark with a
// paler wet edge, each fork thinner
function veins(C, p, dir, L, { n = 4, w = 4.5, spread = 70, op = 1 } = {}) { const r = C.r; let s = '', l = '';
  const seg = (a, b, ww) => { s += `<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke-width="${f(ww)}"/>`; l += `<path d="M${f(a[0] - 0.6)},${f(a[1] - 0.8)}L${f(b[0] - 0.6)},${f(b[1] - 0.8)}" stroke-width="${f(ww * 0.35)}"/>`; };
  const grow = (q, a, len, ww, depth) => { const m = 5; for (let j = 1; j <= m; j++) { a += (r() - 0.5) * 0.5; const q2 = [q[0] + Math.cos(a) * len / m, q[1] + Math.sin(a) * len / m], w2 = ww * (1 - 0.13 * j); seg(q, q2, w2);
      if (depth < 2 && (j === 2 || j === 4) && r() < 0.8) grow(q2, a + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.5), len * 0.45, w2 * 0.7, depth + 1); q = q2; ww = w2; } };
  for (let k = 0; k < n; k++) grow(p, (dir + (k / Math.max(1, n - 1) - 0.5) * spread + (r() - 0.5) * 12) * Math.PI / 180, L * (0.7 + 0.5 * r()), w, 0);
  C.raw(`<g opacity="${op}" stroke-linecap="round" stroke-linejoin="round" fill="none"><g stroke="${ROTV.dark}">${s}</g><g stroke="${ROTV.lite}" opacity="0.7">${l}</g></g>`); }
module.exports = () => {
  const C = hy.card('take_the_rot', { land: [600, 420] }); P.inkDefs(C);
  const floor = 596, ds = 0.98, od = { at: [752, floor - 42], scale: ds, rot: -90, hide: ['rapier', 'dagger'] };
  const dpose = { head: -14, upperarm_n: 46, forearm_n: 15, upperarm_f: 40, forearm_f: 10, thigh_n: 29, shin_n: -17, thigh_f: -19, shin_f: -3 };   // laid straight out on his back
  const Rd = rigFig(X.blank(), 'duelist', dpose, od), tp = Rd.pts('torso');
  // the chest: the top of his torso's drawing, a third of the way down from the neck
  const hd = Rd.J('head'), pv = Rd.J('pelvis'), cx = hd[0] + (pv[0] - hd[0]) * 0.34, th = hull(tp), cut = [];
  for (let i = 0; i < th.length; i++) { const a = th[i], b = th[(i + 1) % th.length]; if ((a[0] - cx) * (b[0] - cx) <= 0 && a[0] !== b[0]) cut.push(a[1] + (b[1] - a[1]) * (cx - a[0]) / (b[0] - a[0])); }
  const chest = [cx, Math.min(...cut)];   // the top of his chest: where a plumb line through it meets his torso's upper outline
  // the salve lying on his chest
  const id = 'take_the_rot', T = X.feats(id), ss = 0.105, sv = X.pinPlan(id, T.points.c, [chest[0], chest[1] + 6], 6, ss, { sy: ss * 0.5 });
  // her near fist on the middle of the salve
  const sc = 1.3, o = { at: [368, floor - 210], scale: sc, rot: 0, hide: ['poppet'] };
  const base = { torso: 44, head: 6, thigh_n: -20, shin_n: 20, thigh_f: 16 };
  const near = X.reach(base, o, 'n', [chest[0] - 2, chest[1] - 6], { sh: [-120, 40], el: [-60, 120] });
  const brow = [hd[0] + 6, hd[1] - 22 * ds];   // her far hand on his brow, feeling the fever
  const far = X.reachPick(near.pose, o, 'f', brow, R => R.J('forearm_f')[1], { tol: 6 }), pose = far.pose;
  X.draw(C, pose, o);
  P.ground(C, od.at[0] - 40, 300, floor + 2, 0.55);
  K.lit(C, () => rigFig(C, 'duelist', dpose, Object.assign({ filter: 'url(#fig)' }, od)));
  sv.put(C);
  // the salve soaking up the rot: violet welling up into it from its underside (clipped to its traced outline), wet,
  // darkest where it touches him, with a lit edge
  const body = X.region(sv, 'body'), bc = X.centroid(body), cb = 'sb' + C.id_(), bys = body.map(q => q[1]), by1 = Math.max(...bys), by0 = Math.min(...bys);
  C.def(`<clipPath id="${cb}"><path d="${X.D(body, true)}"/></clipPath><linearGradient id="${cb}g" x1="0" y1="${f(by1)}" x2="0" y2="${f(by0)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${ROTV.dark}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${ROTV.mid}" stop-opacity="0.42"/><stop offset="1" stop-color="${ROTV.mid}" stop-opacity="0"/></linearGradient>`);
  const blot = CK.blob(C.r, [bc[0] - 6, by1 + 2], (by1 - by0) * 0.95, 14, 0.35, 0.8).map(q => [bc[0] + (q[0] - bc[0]) * 2.4, q[1]]);
  C.raw(`<g clip-path="url(#${cb})"><path d="${X.D(blot, true)}" fill="url(#${cb}g)"/></g>`);
  // the rot that has not gone in yet: beads of it on his chest at the salve's edges, running in
  for (const [dx, r] of [[-0.46, 4.2], [0.5, 3.6], [0.2, 2.8]]) { const p = [bc[0] + dx * (Math.max(...body.map(q => q[0])) - Math.min(...body.map(q => q[0]))), by1 + 3];
    C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(r * 1.6)}" ry="${f(r)}" fill="${X.ROT.fill}" stroke="${X.ROT.edge}" stroke-width="1.3"/><circle cx="${f(p[0] - r * 0.5)}" cy="${f(p[1] - r * 0.3)}" r="${f(r * 0.3)}" fill="${X.ROT.glint}" opacity="0.8"/>`); }
  const R0 = X.probe(pose, o), Fn = X.fist(R0, 'n'), A = X.forearm(R0, 'n');
  // the rot climbing her forearm from the fist toward the elbow (clipped to the forearm's real outline)
  const ring = []; for (let t = 0.02; t <= 1.0; t += 0.07) ring.push(A.top(t, 1)); for (let t = 1.0; t >= 0.02; t -= 0.07) ring.push(A.bot(t, 1));
  const cf = 'hf' + C.id_(); C.def(`<clipPath id="${cf}"><path d="${X.D(ring, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cf})">`); veins(C, X.lerp(A.bot(0.98, 1), A.top(0.98, 1), 0.5), X.deg([A.e[0] - A.w[0], A.e[1] - A.w[1]]), A.L * 0.95, { n: 3, w: 7.5, spread: 26 }); C.raw('</g>');
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  if (process.env.HXDBG) console.warn('  HY take_the_rot: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'chest', chest.map(Math.round), 'Fn', Fn.map(Math.round)].join(' '));
  return C.svg();
};
// the convex hull of a set of points (for a clip round a rig bone's drawing)
function hull(P0) { const p = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
