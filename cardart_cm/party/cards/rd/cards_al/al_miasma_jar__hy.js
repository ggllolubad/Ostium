'use strict';
// Miasma Jar (B+ pass 2026-12-22, second round). A cloister with no roof under a wide dusk sky, its arches broken. From the front he has just thrown the great jar, his arm still out and his hand open -> it has burst on
// the flags -> yellow gas boils up out of its broken body and lies over two foes, one to the breast, one nearly to the eyes. Layers: cloister -> gas -> foe -> gas -> foe -> jar -> gas -> neck, sherds -> him -> hand.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_miasma_jar', { land: [420, 430] }), c = A3.brokenCloister(C), lit = '#f4dca0', L = [780, 260], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), G1 = { body: '#c2ac2c', shade: '#4e400c', lite: '#fff0a0', lx: 0.7 };
  A3.gasMass(C, [rb([[520, 470], [420, 420], [280, 390], [120, 400], [-40, 390]], [34, 70, 80, 74, 66]), rb([[330, 400], [300, 330], [250, 300]], [60, 46, 30], 7), rb([[130, 400], [90, 330], [30, 310]], [60, 44, 30], 5)], { ...G1, seed: 7, op: 0.66, tear: 50, thin: 0.52 });
  const MA = E3.stand(C, [180, 590], 0.94, { bend: [-10, 0, 8, 10, 6], dy: [0, 2, 6, 12, 16], face: 1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.3, }); { const q = ([x, y]) => [180 + x * 0.94, 590 + y * 0.94]; A5.foeArm(C, MA, q([-40, -230]), q([-112, -190]), q([-128, -300]), 0.94, { flip: true }); }
  A3.gasMass(C, [rb([[560, 500], [450, 486], [310, 476], [150, 504], [-40, 486]], [30, 54, 66, 58, 56]), rb([[270, 490], [230, 430], [170, 410]], [50, 40, 26], 7), rb([[70, 500], [30, 440], [-20, 430]], [46, 34, 26], 9)], { ...G1, seed: 12, op: 0.88, tear: 50, thin: 0.55 });
  const MB = E3.stand(C, [392, 574], 0.84, { bend: [10, 4, -4, -8, -10], dy: [0, 4, 12, 22, 28], face: 1, head: 6, L, lit, eyes: 'wide', seed: 8, glow: 0.3, }); { const q = ([x, y]) => [392 + x * 0.84, 574 + y * 0.84]; A5.foeArm(C, MB, q([44, -218]), q([116, -186]), q([106, -286]), 0.84, {}); }
  const B = [600, 546]; A3.brokenJar(C, B, 0.92, { part: 'back' });
  A3.gasMass(C, [rb([[B[0] + 74, B[1] - 150], [B[0] + 20, B[1] - 172], [B[0] - 50, B[1] - 176], [B[0] - 120, B[1] - 140], [B[0] - 190, B[1] - 90], [B[0] - 290, B[1] - 40], [40, 570]], [22, 34, 44, 50, 54, 50, 40], 6), rb([[B[0] - 60, B[1] - 60], [B[0] - 150, B[1] - 30], [B[0] - 260, B[1] + 4], [140, 580]], [34, 42, 40, 34], 8), rb([[B[0] + 40, B[1] - 164], [B[0] - 30, B[1] - 200], [B[0] - 110, B[1] - 186]], [26, 34, 26], 5)], { ...G1, seed: 5, tear: 42, thin: 0.5, deep: 24 });
  A3.brokenJar(C, B, 0.92, { part: 'neck' }); A3.brokenJar(C, B, 0.92, { part: 'front' });
  const o = { at: [984, 398], scale: 1.06, mirror: true, hide: ['apron'], lit: { dx: -7, dy: 3, rim: lit } }; A2.shadow(C, 960, 596, 200, 14); M4.man(C, { torso: 20, head: -6, thigh_n: 28, shin_n: 10, thigh_f: -40, shin_f: 34 }, o, { f: { to: [712, 292], hand: 'open', front: true, turn: -14 }, n: { to: [1000, 372] } }).put();
  return C.svg();
};
