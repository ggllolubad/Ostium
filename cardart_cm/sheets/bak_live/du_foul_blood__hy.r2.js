'use strict';
// Foul Blood (helper G, 2026-12-22). A house shut up for plague, day in the cracks of its boards. He has cut across the foe's shoulder and sprung back -> what comes out is black-green and spits -> where it falls on the boards, and all along his blade, it smokes.
// Anchor: the spitting cut. Layers: room, straw -> foe, axe -> cut, foul blood -> splashes, smoke -> him -> blade -> fist, smoke off the blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du7'), { hy, f } = K, A = require('../parts_al');
const FOUL = { '#120304': '#0a1004', '#6a0e08': '#22340a', '#a01810': '#4c6a18', '#b0221a': '#5a7a1c', '#c02a1c': '#66881f', '#c42c1e': '#6a8c22', '#e8604a': '#b4d048', '#ffb09c': '#ecf8a4', '#b01c12': '#4c6a18', '#c01810': '#5c7e1c', '#a81c12': '#5c7a1c', '#7a100a': '#26380c', '#ffa08a': '#e4f48c', '#2c0403': '#0c1404', '#a01c12': '#4c6a18', '#b02014': '#5e7e1c', '#c83224': '#7c9c2c', '#3a0605': '#0c1404', '#ff9a80': '#e4f48c', '#8a120c': '#5c7c1c', '#240404': '#0c1404', '#3c0605': '#121c06', '#ffb09a': '#dcf090', '#981a12': '#3c5614', '#7a1410': '#2c400e', '#c01a12': '#5e7e1c' };
module.exports = () => {
  const C = hy.card('du_foul_blood', { land: [500, 330] }), L = [516, 150], lit = '#e8f0a8'; T.plagueHouse(C);
  T.strawLitter(C, [[150, 520, 130, 60], [700, 470, 90, 26], [1010, 560, 120, 46], [420, 600, 120, 30]]);
  const M = Y.foe(C, [[300, 640], [306, 520], [318, 400], [344, 306], [362, 248]], 0.98, 1, { L, lit, eyes: 'wide', seed: 5, head: -12, rimW: 4.4, glow: 0.12 });
  M.axe([300, 330], [214, 286], [180, 190], -84, 90, 70, -1, 90);
  for (const [x, y, r, h, l] of [[580, 552, 50, 120, 14], [668, 512, 34, 96, -10], [512, 590, 40, 90, 12], [738, 572, 26, 70, 8]]) { T.foulPool(C, [x, y], r); T.fume(C, [x, y - 4], h, 52, { lean: l, seed: x }); }
  M.arm([364, 346], [428, 432], [446, 512], 'open', true);
  T.recol(C, FOUL, () => { T3.slit(C, [[384, 292], [408, 312], [430, 338], [444, 362]], 7); });
  T.spit(C, [402, 302], [434, 348], [[-26, 285], [-6, 190], [10, 265], [38, 150]], 21, { seed: 9, sag: 0.42, body: '#54731c', deep: '#0c1404', lite: '#e4f48c' });
  // at the wound it is nearly black
  C.raw(`<path d="${T.S([[392, 292], [414, 290], [450, 296], [470, 312], [474, 334], [462, 358], [446, 366], [428, 350], [408, 322]], 0.8)}" fill="#0e1806" opacity="0.9" filter="${A.blurF(C, 5)}"/>`);
  const g = [806, 214], a = -152, o = { at: [900, 380], scale: 1.02, mirror: true, hide: ['rapier', 'dagger'] };
  U.feetShadow(C, [820, 1010], 606, 1);
  const R = U.fit(C, 'duelist', { torso: -14, head: 4, cape: 40, sash: 30 }, o, { n: g, f: [1010, 330], feet: { n: [806, 580], f: [1000, 590] } }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: '#f0f4b8' }); T.nearRim(C, R);
  const B = U.rapier(C, g, a, 246, { k: 1.8 }); T.smear(C, B.at, 0.2, 1, 1.8, { col: '#4c6a18', lite: '#e4f48c' }); for (const [t, h, l] of [[0.35, 74, 12], [0.66, 96, -8], [0.92, 80, 10]]) T.fume(C, B.at(t), h, 44, { lean: l, seed: Math.round(t * 99) }); { const q = B.at(0.8); T.recol(C, FOUL, () => T3.drip(C, [q[0], q[1] + 2], 40, 6, 3)); } R.top(['hand_n']);
  return C.svg();
};
