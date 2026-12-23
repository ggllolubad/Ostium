'use strict';
// Cut Short (2026-12-22, restaged). A spinning room, morning. One bright red thread runs from the great wheel's spindle across the room into the foe's breast: its life -> she brings her shears down on it, a fist in each ring;
// it is half through and fraying -> and already the foe is going to ash from the feet up, a hand at the place where the thread goes in. Anchor: the shears' bite on the thread.
// Layers: room -> wheel -> foe going to ash -> thread -> her -> shears -> fists -> frayed ends.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), H2 = require('../parts_hx2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_cut_the_cord', { land: [760, 300] }), L = [660, 160], lit = '#ffe8c4', r = PV.rng11(6); X.spinRoom(C); H2.spinWheel(C, [560, 418], 124, 582);
  const e = [930, 372], b = [452, 424], cut = [760, 392]; X.ashHeap(C, [[840, 596], [930, 590], [1010, 594], [1060, 600]], 16, { seed: 3 });
  X.ashAway(C, () => { const M = PV.cloak(C, { spine: [[946, 604], [950, 520], [952, 436], [944, 360], [920, 306]], k: 0.96, face: -1, head: 16, L, lit, eyes: 'wide', seed: 5, glow: 0.14, shadow: false }); PV.sleeve(C, [980, 372], [1010, 474], [940, 412], 0.92, { col: M.col, rim: M.rim, op: 0.9, hand: 'fist', drop: 6, lw: 3 }); }, 468, 600, [830, 1070], { dir: [1, -0.55] });
  H2.spindle(C, [404, 414], [500, 432], { cop: 0 }); X.body(C, smooth([[424, 408], [446, 396], [470, 410], [488, 428], [462, 440], [438, 434]], true), { col: '#a8241c', dark: '#3a0806', lite: '#ff9a80', w: 4, r: 6 }); for (let i = 0; i < 5; i++) X.line(C, [[434 + i * 10, 404 + i * 2], [440 + i * 10, 434 + i * 1.6]], 2, '#5a0c08', 0.7);
  const th = q => O.redThread(C, q, 6.5, { shadow: false }); PV.halo(C, cut, 120, 0.5, '#ff6a50'); th([b, [600, 402], [cut[0] - 5, cut[1]]]); th([[cut[0] + 7, cut[1] + 1], [850, 384], e]); PV.halo(C, e, 60, 0.6, '#ff6a50');
  const P0 = [614, 258], o = { at: [224, 474], scale: 1.3 }, G = { up: [482, 148], dn: [434, 254] }, R = O.orac(C, 'oracle', { torso: 16, head: 6 }, o, { f: G.up, n: G.dn }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffe8c4' });
  const S = X.shears(C, P0, 36, 11, 236, 116, 36, { opH: 20 }); U.LOG('rings ' + S.up.rc.map(Math.round) + ' / ' + S.dn.rc.map(Math.round)); R.topF(); R.topN();
  // what is left of the thread in the blades' bite: a few fibres still holding, the rest sprung back
  for (const [x, s] of [[cut[0] - 6, -1], [cut[0] + 8, 1]]) for (let i = 0; i < 6; i++) { const a = (r() - 0.5) * 2.4, l = 14 + r() * 20; X.line(C, [[x, cut[1]], [x + s * l * 0.4, cut[1] + a * 8], [x + s * l * (0.5 + r() * 0.4), cut[1] + a * 20]], 2.2, r() < 0.5 ? '#ff7a60' : '#c8281c'); } X.line(C, [[cut[0] - 8, cut[1] + 1], [cut[0] + 10, cut[1] + 2]], 2.4, '#ff8a70');
  return C.svg();
};
