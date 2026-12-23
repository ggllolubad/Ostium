'use strict';
// Bandolier (B+ pass 2026-12-22). At the armoury bench, by lantern light, close: he hauls a broad new bandolier tight across his chest, one fist
// seating a flask in its loop, the other pulling the tail through the buckle -> six big full flasks, each its own colour, sit in stitched loops along it.
// Layers: armoury -> lantern -> him -> band -> flasks -> loops -> buckle, tail -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_bandolier', { land: [560, 400] }), c = A2.armouryBench(C); PV.cageLantern(C, [900, 40], 1.25, 0); PV.halo(C, [900, 150], 300, 0.4, '#ffc070');
  // the band comes over his far shoulder: its upper end turns away there, under beard and scarf
  const BP = [[606, 236], [634, 300], [622, 362], [566, 442], [462, 516], [366, 552], [330, 560]], gN = [346, 566], gF = [664, 392], R = M4.man(C, { torso: 4, head: 8 }, { at: [490, 662], scale: 1.62, hide: ['flask'], fore: [1, 1.2], lit: { dx: 6, dy: 3, rim: '#ffd090' } }, { n: { to: gN, grip: 160 }, f: { to: gF, hand: 'clasp', span: 1.1, front: true, elbow: -1 } }); R.put();
  const over = [[540, 262], [600, 268], [642, 280], [672, 302], [690, 330]], cid = 'bn' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(over, false)}L1130,330V700H-10V262Z"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`);
  const B = A2.strapBand(C, BP, 84, { seed: 5 }), q = B.q, dir = t => { const a = B.at(Math.max(0, t - 0.04), 0), b = B.at(Math.min(1, t + 0.04), 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  C.raw(`</g><path d="${smooth(over.slice(1, 4), false)}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${smooth(over.slice(1, 4).map(p => [p[0] - 2, p[1] + 7]), false)}" stroke="#c08850" stroke-width="5" fill="none" opacity="0.8"/>`);
  const FL = [['#c8841e', 0, '#8a2a1e'], ['#3c8a3a', 1, null], ['#a82c24', 2, '#c8b078'], ['#2e6ea8', 0, null], ['#7a4a9c', 1, '#2a2a2e'], ['#c8b43c', 2, null]];
  for (const [i, [liq, sh, wax]] of FL.entries()) { const t = 0.25 + i * 0.104, u = dir(t), n = [-u[1], u[0]], sg = n[0] > 0 ? 1 : -1, k = 1.0, a = Math.atan2(-n[1] * sg, -n[0] * sg) * 57.3 + 90, m = B.at(t, 0), p = [m[0] + n[0] * sg * 44, m[1] + n[1] * sg * 44]; C.raw(`<ellipse cx="${f(m[0] + 8)}" cy="${f(m[1] + 14)}" rx="34" ry="44" fill="#000" opacity="0.5" filter="url(#soft)"/>`); A2.bigFlask(C, p, a, k, liq, { shape: sh, wax, level: 0.86 });
    // its loop: a strip of the same leather bulging over the belly, both ends stitched down
    const Q = (x, y) => [m[0] + u[0] * x + n[0] * sg * y, m[1] + u[1] * x + n[1] * sg * y], e = 43, lp = smooth([Q(-e, 4), Q(-26, -3), Q(0, -7), Q(26, -3), Q(e, 4), Q(e, 24), Q(26, 20), Q(0, 17), Q(-26, 20), Q(-e, 24)], true, 0.7); C.raw(`<path d="${lp}" fill="#8a5630" stroke="${INK}" stroke-width="3.6"/><path d="${smooth([Q(-e + 4, 7), Q(-24, 1), Q(0, -3), Q(24, 1), Q(e - 4, 7)], false)}" stroke="#f0b878" stroke-width="3" fill="none" opacity="0.8"/><path d="${smooth([Q(-e + 4, 21), Q(-24, 17), Q(0, 13), Q(24, 17), Q(e - 4, 21)], false)}" stroke="#2a1408" stroke-width="4" fill="none" opacity="0.5"/>`); }
  // the brass buckle, its tongue through the tail
  { const t = 0.845, u = dir(t), n = [-u[1], u[0]], m = B.at(t, 0), Q = (x, y) => [m[0] + u[0] * x + n[0] * y, m[1] + u[1] * x + n[1] * y], fr = e => A2.PL([Q(-20 + e, -52 + e), Q(20 - e, -52 + e), Q(20 - e, 52 - e), Q(-20 + e, 52 - e)]); C.raw(`<path d="${fr(0)}" fill="none" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/><path d="${fr(0)}" fill="none" stroke="#b8862e" stroke-width="10.5" stroke-linejoin="round"/><path d="${fr(-1)}" fill="none" stroke="#fff0b0" stroke-width="2.6" stroke-linejoin="round" opacity="0.85"/>`); A.tube(C, [Q(-22, 0), Q(26, 0)], 9, 7, { col: '#c8963a', dark: '#3a2408', lite: '#fff0b0', w: 2.6 }); for (const x of []) C.raw(`<ellipse cx="${f(Q(x, 0)[0])}" cy="${f(Q(x, 0)[1])}" rx="5" ry="4" fill="#140a04"/>`); }
  R.put({ arms: true });
  return C.svg();
};
