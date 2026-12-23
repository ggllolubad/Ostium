'use strict';
// Miasma Jar (B+ pass 2026-12-22, second round). A cloister with no roof under a wide dusk sky, its arches broken. From the front he has just thrown the great jar, his arm still out and his hand open -> it has burst on
// the flags -> yellow gas boils up out of its broken body and lies over two foes, one to the breast, one nearly to the eyes. Layers: cloister -> gas -> foe -> gas -> foe -> jar -> gas -> neck, sherds -> him -> hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_miasma_jar', { land: [420, 430] }), c = A3.brokenCloister(C), lit = '#f4dca0', L = [780, 260], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), G1 = { body: '#c2ac2c', shade: '#4e400c', lite: '#fff0a0', lx: 0.7 };
  A3.gasMass(C, [rb([[520, 470], [420, 420], [280, 390], [120, 400], [-40, 390]], [34, 70, 80, 74, 66]), rb([[320, 390], [300, 300], [340, 226]], [60, 40, 8], 7), rb([[120, 390], [90, 300], [130, 220]], [60, 36, 8], 5)], { ...G1, seed: 7, op: 0.66, tear: 50, thin: 0.52 });
  E3.stand(C, [180, 590], 0.94, { bend: [-10, 0, 8, 10, 6], dy: [0, 2, 6, 12, 16], face: 1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.3, nearTop: true, near: { el: [-104, -176], wr: [-150, -290], hand: 'open', sh: [-44, -236] }, far: { el: [120, -160], wr: [150, -70], hand: 'open', sh: [60, -238] } });
  A3.gasMass(C, [rb([[560, 500], [450, 486], [310, 476], [150, 504], [-40, 486]], [30, 54, 66, 58, 56]), rb([[258, 480], [236, 388], [276, 310]], [50, 38, 8], 7), rb([[90, 500], [70, 400], [110, 340]], [46, 28, 8], 9)], { ...G1, seed: 12, op: 0.88, tear: 50, thin: 0.55 });
  E3.stand(C, [392, 574], 0.84, { bend: [10, 4, -4, -8, -10], dy: [0, 4, 12, 22, 28], face: 1, head: 6, L, lit, eyes: 'wide', seed: 8, glow: 0.3, nearTop: true, near: { el: [-90, -150], wr: [-140, -84], hand: 'open', sh: [-26, -230] }, far: { el: [116, -180], wr: [146, -290], hand: 'open', sh: [54, -234] } });
  const B = [600, 546]; A3.brokenJar(C, B, 0.92, { part: 'back' });
  A3.gasMass(C, [rb([[B[0], B[1] - 158], [B[0] - 16, B[1] - 204], [B[0] - 66, B[1] - 250], [B[0] - 60, B[1] - 330]], [46, 62, 50, 10], 6), rb([[B[0] - 40, B[1] - 180], [476, 440], [390, 480], [270, 550], [110, 590]], [50, 60, 54, 48, 34], 8), rb([[B[0] + 10, B[1] - 170], [B[0] + 66, B[1] - 186], [B[0] + 110, B[1] - 150]], [32, 26, 8], 3), rb([[450, 480], [430, 400], [456, 350]], [44, 28, 8], 5)], { ...G1, seed: 5, tear: 42, thin: 0.5, deep: 24 });
  A3.brokenJar(C, B, 0.92, { part: 'neck' }); A3.brokenJar(C, B, 0.92, { part: 'front' });
  const o = { at: [984, 398], scale: 1.06, mirror: true, hide: ['flask', 'apron', 'hand_f'] }, F = [706, 288], R = A.fig(C, { torso: 20, head: -6, thigh_n: 28, shin_n: 10, thigh_f: -40, shin_f: 34 }, o, { f: F, n: [1010, 356] }); PV.log('al_mj', `df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 960, 596, 200, 14); K.lit(C, () => R.draw(), { dx: -7, dy: 3, rim: lit });
  const e = R.J('forearm_f'), w = R.J('hand_f'), l = Math.hypot(w[0] - e[0], w[1] - e[1]); PV.log('al_mj', `e ${e} w ${w}`); A3.gloveOpen(C, w, [(w[0] - e[0]) / l, (w[1] - e[1]) / l], 0.86);
  return C.svg();
};
