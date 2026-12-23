'use strict';
// Bad Tidings (rebuilt 2026-12-23, HU). A post road in October, two files of yellow poplars. She has met the foe on it and holds a black-edged letter out to it, its written side to the foe, its black-edged back to us -> it reads, and its hands go to its head.
// Anchor: the letter. Layers: road -> foe -> her -> back of her hand -> letter, seal -> her thumb.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Y = require('../parts_x2'), HR = require('../parts_hxr'), HV = require('../parts_hxv'), W = require('../parts_pvr').patched('./parts_hxw', [ // the writing is on HIS side: we see the letter's back, its lines only shining through; no puddles in the ruts (white discs nobody could name)
  ['for (const [x, z, w0] of [[-0.86, 3.4, 40], [0.8, 2.6, 54]])', 'for (const [x, z, w0] of [])'], ["[[0, '#c8b48c'], [0.35, '#f4e8c8'], [1, '#fff8e0']]", "[[0, '#a08c66'], [0.4, '#c4b48c'], [1, '#e4d6b0']]"], ["1.7, '#2c1c12', 0.9); u += l + 0.05;", "2, '#8c7850', 0.42); u += l + 0.05;"]]), { hy } = K;
module.exports = () => {
  const C = hy.card('bad_tidings', { land: [560, 330] }), lit = '#ffecc0'; W.poplarRoad(C);
  H.shade(C, 892, 604, 140); const M = Y.foe(C, [[884, 610], [896, 500], [900, 404], [892, 316], [874, 262]], 1.02, -1, { L: [600, 160], lit, eyes: 'wide', seed: 5, rimW: 3.8, head: -4 }); J.up(C, M, [946, 344], [1010, 300], [958, 206]); J.up(C, M, [846, 344], [752, 336], [762, 226], true);
  const s = 1.42, w0 = [470, 306], R = HV.fit(C, 'hexweaver', { torso: -2, head: 2 }, { at: [292, 508], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, { n: w0, f: [214, 560] }, { hid: true }); J.litClean(C, R, { dx: -6, dy: 4, rim: lit });
  const w = R.J('hand_n'), a = U.ang(R.J('forearm_n'), w), q = [[506, 234], [606, 250], [602, 432], [502, 462]], p = [508, 296]; HR.gripBack(C, w, p, a * 0.3, 0.86);
  W.letterTo(C, q); W.thumbOver(C, [494, 306], [540, 292], 20); HR.wraps(C, w, a, 13.5 * s, { n: 4 });
  return C.svg();
};
