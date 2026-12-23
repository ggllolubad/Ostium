'use strict';
// Searching Gaze (repair 2026-12-21). A candle-lit nave, a congregation at prayer, all backs and bowed hoods -> he stands close at the
// right and lets his eyes go along the rows -> and stops at the one that is wrong: it has turned round, it is looking back at him, and the
// shell of light it wears under everything has begun to show, and to crack.
// 3D: we stand at his shoulder; the congregation in two rows down the nave, small enough to be a crowd; the one, in a gap of its own.
// Layers: nave, candles -> far row -> the one, its shell -> near row -> him, head and shoulders.
const K = require('../r2kit'), P9 = require('../parts_pvz'), VZ = require('../parts_vez'), MX = require('../parts_mx'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_searching_gaze', { land: [380, 220] }), lit = '#ffcf88', r = A.rng11(4);
  A.nave(C, { win: [[120, 140], [380, 140], [640, 140]], moon: [120, 40], seed: 17, stone: '#54432e', L: [380, 200], top: [[-20, -20], [1140, -20]] });
  C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#c07828" opacity="0.13"/>');
  for (const [x, y, h] of [[30, 330, 150], [252, 322, 140], [508, 322, 140], [752, 330, 150]]) { A.fbar(C, [[x, y], [x, y + h]], 9, { pal: A.PAL.iron, t: 3 }); MX.standFoot(C, [x, y + h], 0.95); A.fbar(C, [[x - 26, y + 2], [x + 26, y + 2]], 9, { pal: A.PAL.iron, t: 3 }); for (const d of [-20, 0, 20]) { C.raw(`<rect x="${x + d - 5}" y="${y - 30 - (d ? 0 : 12)}" width="10" height="${30 + (d ? 0 : 12)}" fill="#ecd8a4" stroke="${INK}" stroke-width="2.4"/>`); A.flames(C, [{ b: [x + d, y - 28 - (d ? 0 : 12)], a: -90, L: 25, w: 11, s: 2, ph: d }], { glow: 0.5 }); } A.halo(C, [x, y - 46], 130, 0.6, '#ffb050'); }
  const back = (x, y, k, sd) => VZ.praying(C, x, y, k, sd, lit) || P9.hooded().cloak(C, { w: [98, 86, 80, 88, 60], spine: [[x, y], [x + 1, y - 90 * k], [x + 2, y - 220 * k], [x + 1, y - 330 * k], [x + (r() - 0.5) * 10, y - 384 * k]], k, face: sd % 2 ? 1 : -1, head: 10 + r() * 10, L: [380, 60], lit, eyes: 'none', rear: true, seed: sd, glow: 0.24, rimW: 2.4, folds: 4 });
  for (const [x, sd] of [[58, 3], [166, 8], [520, 5], [626, 12]]) back(x, 528, 0.5, sd);
  // the one
  const T = { spine: [[348, 560], [348, 500], [350, 420], [354, 356], [360, 320]], k: 0.62, face: 1, head: 4, L: [560, 200], lit: '#cfe4ff', eyes: 'wide', seed: 22, glow: 0.3, rimW: 3 }; A.halo(C, [354, 380], 300, 0.6, '#7cbcff'); A.cloak(C, T); A.wardEgg(C, [354, 378], 122, 208, { open: [-34, 12], seed: 15, cracks: 6 }); A.wardPlates(C, [[486, 330, 15], [500, 372, 11], [478, 398, 9]], { seed: 8 });
  for (const [x, sd] of [[96, 17], [560, 14], [226, 21]]) back(x, 640, x === 226 ? 0.58 : 0.66, sd);
  const s = 1.72, o = { at: [1010, 694], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, R = A.hero(C, { torso: 3, head: 1, upperarm_f: 62, forearm_f: 10 }, o); R.put(); A.log('pv_searching_gaze', `head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
