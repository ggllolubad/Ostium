'use strict';
// Stored Breath. Kneeling on one knee over the bellows: the far fist hauling a cord tight, the near palm on the leather.
// Chain: the bellows stands on its nozzle on a stone flag, drawn wide open and full of breath -> the elementalist has
// stopped its nozzle with wax and is binding its handles with cord so it cannot close -> the breath is kept for later;
// only a thread of it leaks at the nozzle (Retain; Focus, then Focus doubled).
// Anchors: the bellows stands on the flag by its own nozzle tip (image point); the cord runs between its two handle ends
// (image points) and on into his far fist; his near palm is solved onto the leather (image point).
// Layers: flag; shadow; hero; bellows; wax on the nozzle; cord turns and knot; the cord's tail to his fist; his hands.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_stored_breath', C = hy.card(id, { land: [620, 300], course: 'water' });
  P.inkDefs(C);
  const nI = [14, 796], N = [650, 560], rot = -70, s = 0.3, B = q => P.pinAt(nI, N, rot, s, q);
  S.slab(C, 190, 1090, N[1] - 60, N[1] + 40, { col: '#6a665e', inset: 70 });
  C.raw(`<ellipse cx="${f(N[0] + 20)}" cy="${f(N[1] + 4)}" rx="120" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  const hU = B([1096, 44]), hL = B([1326, 690]), kn = [(hU[0] + hL[0]) / 2 - 6, (hU[1] + hL[1]) / 2 + 8], leather = B([700, 500]);
  const sc = 1.05, at = [330, 452], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: 16, head: -6, thigh_n: -78, shin_n: 100, thigh_f: -8, shin_f: 92, hand_f: 30, hand_n: 40 };
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [kn[0] - 132, kn[1] + 92], { sh: [-110, -20], el: [0, 72] }).pose;
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), leather, { sh: [-90, 10], el: [30, 130] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip();
  P.ground(C, 330, 170, 604);
  R.put();
  EL.pin(C, id, nI, N, rot, s, { filter: 'url(#fig)' });
  // the nozzle stopped with a lump of wax; a thread of breath leaking by it
  EL.waxSeal(C, [N[0] + 2, N[1] - 14], 15, { rune: 'water', sq: 0.8 });
  P.puffs(C, [N[0] + 22, N[1] - 20], 70, { w: 14, n: 4, drift: 1.4, col: '#e8f0f4', shade: '#7a8e9c', op: 0.5, curls: 0 });
  // the cord: three turns from one handle's end to the other, a knot at the middle, its tail hauled taut into his fist
  for (const k of [-1, 0, 1]) S.rope(C, [[hU[0] - 4, hU[1] + 14 + k * 9], [kn[0], kn[1] + k * 7 + 5], [hL[0] + 4, hL[1] + 14 + k * 9]], 6);
  S.rope(C, [kn, [(kn[0] + g[0]) / 2, (kn[1] + g[1]) / 2 + 3], g], 6); S.knot(C, kn, 9, -10);
  R.over(['hand_f', 'hand_n']);
  return C.svg();
};
