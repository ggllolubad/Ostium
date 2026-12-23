'use strict';
// Numbing Cold (repair 2026-12-22). Close, in an ice cellar: both his gauntlets, white with rime, have shut on the arm a foe reached out with -> frost runs along its sleeve from
// the two grips and into its fingers, icicles hang from it -> one more behind is whitening already. Anchor: the foe's forearm. (Redrawn 2026-12-23.)
// Layers: cellar -> foes behind -> foe -> its arms -> frost on them -> him, big, at the left -> fists over the wrists -> rime, breath of cold.
const K = require('../r2kit'), V = require('../parts_lvb'), Y = require('../parts_x2'), F2 = require('../parts_fix2'), G2 = require('../parts_grip'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_numbing_cold', { land: [600, 300] }), L = [600, 40], lit = '#bfe0f4';
  W.iceCellar(C, { L });
  const back = (sp, k, face, o) => { const F = Object.assign({ spine: sp, k, face, L, lit, eyes: 'wide', glow: 0.26, shadow: false }, o); PV.cloak(C, F); W.frostOn(C, PV.cloakAt(C, F), { amt: 0.8, seed: o.seed }); };
  back([[34, 640], [40, 540], [48, 440], [62, 370], [76, 334]], 0.74, 1, { seed: 9, head: 10 });
  // the foe: one arm still raised with its blade, the other caught: black from hand to shoulder
  const sh = [882, 452], el = [766, 446], w = [618, 268], k = 1.36, M = Y.foe(C, [[930, 700], [936, 600], [924, 490], [892, 400], [874, 352]], k, -1, { head: -12, L, lit, eyes: 'wide', seed: 6, glow: 0.2, shadow: false, rimW: 4 });
  M.sword([984, 448], [1064, 372], [1040, 236], -104, 190, 12);
  const g = X => PV.sleeve(X, sh, el, w, k, { col: '#090605', rim: M.rim, op: 1, hand: 'open', drop: 12, lw: 4 }); g(C); const ps = A.handPaths(C, g);
  const l0 = Math.hypot(w[0] - el[0], w[1] - el[1]), u = [(w[0] - el[0]) / l0, (w[1] - el[1]) / l0], dn = [u[1], -u[0]], at = (t, o) => [el[0] + (w[0] - el[0]) * t + dn[0] * o, el[1] + (w[1] - el[1]) * t + dn[1] * o], up = Math.atan2(-dn[1], -dn[0]) / V.D2;
  // the cold goes out from both grips, along the sleeve and into the fingers
  const id = 'nc' + C.id_(); C.def(`<clipPath id="${id}">${ps.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${id})">`);
  W.frostCreep(C, at(0.92, 0), u, 150, 60, { seed: 3 }); W.frostCreep(C, at(0.2, 0), [-u[0], -u[1]], 120, 58, { seed: 8 }); W.frostCreep(C, at(0.3, 0), u, 96, 54, { seed: 5 }); W.frostCreep(C, at(0.75, 0), [-u[0], -u[1]], 70, 52, { seed: 12 }); C.raw('</g>');
  const gn = at(0.84, 27), gf = at(0.16, 31), R = W.him(C, { torso: 13, head: 2 }, { at: [222, 690], scale: 1.6 }, { n: { to: [gn[0] + dn[0] * 22 - 4, gn[1] + dn[1] * 22], len: 1.5, bend: 1 }, f: { to: [gf[0] + dn[0] * 22 - 8, gf[1] + dn[1] * 22], len: 1.6, bend: 1 } });
  V.whole(C, {}, () => F2.noFists(C, R, () => R.draw()));
  g(C); C.raw(`<g clip-path="url(#${id})">`); W.frostCreep(C, at(0.92, 0), u, 150, 60, { seed: 3 }); W.frostCreep(C, at(0.2, 0), [-u[0], -u[1]], 120, 58, { seed: 8 }); W.frostCreep(C, at(0.3, 0), u, 96, 54, { seed: 5 }); W.frostCreep(C, at(0.75, 0), [-u[0], -u[1]], 70, 52, { seed: 12 }); C.raw('</g>');
  // his forearms rimed towards the hands; the plated fingers up over the front of the sleeve
  for (const [s, p, kk] of [['f', gf, 1.62], ['n', gn, 1.76]]) { const e = R['el_' + s], q = R['wr_' + s]; W.whiten(C, () => F2.noFists(C, R, () => R.top(s, ['fore', 'hand'])), { k: 0.75, grad: [e, q] }); W.whiten(C, () => G2.overEdge(C, p, up, kk), { k: 0.8 }); }
  W.crust(C, [at(0.98, -26), at(0.8, -28), at(0.55, -29), at(0.3, -29), at(0.1, -30)], 9, { seed: 4 });
  for (const [t, l] of [[0.42, 40], [0.5, 62], [0.58, 34], [1.16, 30], [1.24, 44]]) W.icicle(C, at(t, 24), l, 6, { seed: t * 50 });
  PV.flipCard(C); return C.svg();
};
