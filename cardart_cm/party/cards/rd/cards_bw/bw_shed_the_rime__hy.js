'use strict';
// Icicle Fringe (repair 2026-12-22). Under the eaves of a timber hall, snow on its thatch: he puts his shoulder and both palms to the corner post and it cracks and goes over -> the fringe of
// great icicles breaks off the eave from the right and comes down on three foes; one lands on a hood, a row still hangs at the left.
// Anchor: the eave's edge. Layers: night, hall wall -> foes -> falling ice behind -> eave, thatch, what still hangs -> post -> him -> bursting ice in front.
const K = require('../r2kit'), V = require('../parts_lvb'), A = require('../parts_al'), PV = require('../parts_pv'), Y = require('../parts_x2'), GR = require('../parts_grip'), X1 = require('../parts_fix1'), W = require('../parts_bw'), B4 = require('../parts_bm4'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), D9 = require('../parts_du9'), { hy, f, smooth, INK } = K, { D } = W;
module.exports = () => {
  const C = hy.card('bw_shed_the_rime', { land: [700, 300] }), r = PV.rng11(6), L = [520, 60], lit = '#cfe4f2';
  const hush = new Proxy(C, { get: (t, k) => k === 'raw' ? s => { if (!/fill="url\(#il|stroke="#ffffff" stroke-width="1.6"|stroke="#fff"/.test(s)) t.raw(s); } : typeof t[k] === 'function' ? t[k].bind(t) : t[k] });
  const E = W.eaveHall(hush), F = { L, lit, glow: 0.22, rimW: 4 };
  { const M = Y.foe(C, [[604, 588], [604, 530], [604, 462], [600, 404], [594, 360]], 0.7, 1, { ...F, eyes: 'wide', seed: 7, head: -10 }); M.sword([636, 412], [676, 468], [682, 410], -78, 84, 10); }
  { const M = Y.foe(C, [[838, 592], [842, 532], [848, 464], [858, 406], [870, 364]], 0.74, -1, { ...F, eyes: 'shut', seed: 9, head: 14 }); F3.handUp(C, M, [826, 422], [774, 476], [764, 424]); }
  { const M = Y.foe(C, [[1038, 590], [1042, 528], [1044, 458], [1042, 398], [1036, 354]], 0.7, -1, { ...F, eyes: 'wide', seed: 4, head: -12 }); M.cleaver([1010, 420], [968, 488], [952, 436], -108, -1, 0.95); }
  const post = () => D9.splitPost(C, [434, 576], [466, 300], [440, 96], 23); post(); require('../parts_bw7').bend(C, () => E.eave(), (x, y) => { const d = (x - 440) / 130; return [x, y + 22 * Math.exp(-d * d)]; });
  for (const [x, l, w] of [[504, 78, 17], [548, 104, 22], [598, 70, 17], [640, 92, 20]]) X1.bigIcicle(C, [x, 138], l, w, { seed: x });
  for (const [x, w] of [[694, 18], [762, 20], [826, 16], [872, 22], [942, 20], [1008, 17], [1082, 21]]) X1.iceStub(C, [x, 138], w, x);
  for (const [x, y, l, w, a] of [[738, 196, 150, 22, 6], [956, 178, 172, 24, -4]]) X1.bigIcicle(C, [x, y], l, w, { seed: x, a, brk: true });
  // the one that lands: its point broken on the hood
  X1.bigIcicle(C, [884, 166], 104, 24, { seed: 31, a: 3, brk: true }); W.iceBurst(C, [880, 252], 54, { seed: 4, n: 10, spread: 230 });
  for (const [x, y, l, w, a] of [[730, 588, 84, 15, 80], [946, 600, 60, 13, -80]]) X1.bigIcicle(C, [x, y], l, w, { seed: x, a, brk: true });
  const R = W.him(C, { torso: 30, head: -10 }, { at: [290, 376], scale: 0.92, feet: { n: [120, 556], f: [320, 562] } }, { n: { to: [402, 440], grip: -80, len: 1.4, bend: 1 }, f: { to: [414, 360], grip: -80, len: 1.45, bend: 1 } });
  R.shadow(604); F2.noFists(C, R, () => V.calm(C, () => R.draw()));
  // the post again over his glow, cut away where he stands before it; then each forearm's plate run on into its gauntlet
  const he = ['n', 'f', 0].map(q => () => F2.noFists(C, R, () => q ? R.top(q) : R.only(Object.keys(R.h.J).filter(b => !/^(upperarm|forearm|hand)_|^mace$|^door$/.test(b)), false)));
  D9.under(C, null, he, () => B4.inside(C, 'M380,150H620V600H380Z', post), { grow: 3.2 }); D9.under(C, null, [he[0]], () => D9.vambrace(C, [380, 350], [424, 357], 15, 19, { dim: 0.35 })); D9.vambrace(C, [366, 356], [410, 430], 19, 19);
  GR.overEdge(C, [429, 434], -6, 1.0); GR.overEdge(C, [437, 356], -6, 0.96);
  PV.snowFall(C, 50, 5);
  return C.svg();
};
