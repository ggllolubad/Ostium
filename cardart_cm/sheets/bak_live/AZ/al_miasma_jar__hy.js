'use strict';
// Miasma Jar (B+ pass 2026-12-22, second round). A cloister with no roof under a wide dusk sky, its arches broken. From the front he has just thrown the great jar, his arm still out and his hand open -> it has burst on
// the flags -> yellow gas boils up out of its broken body and lies over two foes, one to the breast, one nearly to the eyes. Layers: cloister -> gas -> foe -> gas -> foe -> jar -> gas -> neck, sherds -> him -> hand.
const K = require('../r2kit'), F9 = require('../parts_fix9'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const tint = () => C.raw('<ellipse cx="290" cy="430" rx="300" ry="150" fill="#c2ac2c" opacity="0.13" filter="url(#soft)"/><ellipse cx="290" cy="340" rx="260" ry="130" fill="#c2ac2c" opacity="0.1" filter="url(#soft)"/>');
  const C = hy.card('al_miasma_jar', { land: [420, 430] }), c = A3.brokenCloister(C), lit = '#f4dca0', L = [780, 260], rb = (q, w, sd = 4) => A.ribD(q, w, 40, 0.34, sd), G1 = { body: '#c2ac2c', shade: '#4e400c', lite: '#fff0a0', lx: 0.7 };
  F9.softly(C, 7, 0.8, [250, 420], () => A3.gasMass(C, [rb([[520, 470], [420, 420], [280, 390], [120, 400], [-40, 390]], [34, 70, 80, 74, 66]), rb([[330, 400], [300, 330], [250, 300]], [60, 46, 30], 7), rb([[130, 400], [90, 330], [30, 310]], [60, 44, 30], 5)], { ...G1, seed: 7, op: 0.8, tear: 50, thin: 0.52 }));
  // the gas is thick at the ground: this one's robe goes down into it and is lost there
  C.def('<linearGradient id="mjg" gradientUnits="userSpaceOnUse" x1="0" y1="446" x2="0" y2="520"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mjm" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1180" height="660"><rect x="-20" y="-20" width="1180" height="660" fill="url(#mjg)"/></mask>'); C.raw('<g mask="url(#mjm)">');
  A5.foeTall(C, [172, 592], 492, { k: 0.69, bend: [-4, 0, 4, 8, 6], face: 1, head: 2, L, lit, eyes: 'wide', seed: 5, glow: 0.3, armN: [[92, 316], [70, 222], { flip: true }] }); C.raw('</g>');
  tint(); F9.softly(C, 6, 0.95, [330, 470], () => A3.gasMass(C, [rb([[560, 500], [450, 486], [310, 476], [150, 504], [-40, 486]], [30, 54, 66, 58, 56]), rb([[270, 490], [230, 430], [170, 410]], [50, 40, 26], 7), rb([[70, 500], [30, 440], [-20, 430]], [46, 34, 26], 9)], { ...G1, seed: 12, op: 1, tear: 50, thin: 0.55 })); C.raw('<g mask="url(#mjm)">');
  A5.foeTall(C, [386, 578], 448, { k: 0.63, bend: [6, 2, -2, -6, -8], face: 1, head: 6, L, lit, eyes: 'wide', seed: 8, glow: 0.3, armN: [[462, 332], [458, 246], {}] }); C.raw('</g>'); tint();
  const B = [600, 546]; A3.brokenJar(C, B, 0.92, { part: 'back' });
  const front = () => A3.gasMass(C, [rb([[B[0] + 70, B[1] - 120], [B[0] + 26, B[1] - 146], [B[0] - 40, B[1] - 150], [B[0] - 112, B[1] - 128], [B[0] - 190, B[1] - 88], [B[0] - 290, B[1] - 46], [40, 566]], [36, 48, 48, 50, 50, 50, 42], 6), rb([[B[0] - 90, B[1] - 80], [B[0] - 170, B[1] - 44], [B[0] - 260, B[1] - 8], [140, 570]], [34, 44, 42, 34], 8)], { ...G1, seed: 8, tear: 30, thin: 0.42, deep: 24 }); F9.softly(C, 9, 1, [280, 400], front); F9.softly(C, 5, 0.95, [330, 440], front);
  A3.brokenJar(C, B, 0.92, { part: 'neck' }); A3.brokenJar(C, B, 0.92, { part: 'front' });
  const o = { at: [984, 398], scale: 1.06, fore: [1, 1.3], mirror: true, hide: ['apron'], lit: { dx: -7, dy: 3, rim: lit } }; A2.shadow(C, 960, 596, 200, 14); M4.man(C, { torso: 20, head: -6, thigh_n: 28, shin_n: 10, thigh_f: -40, shin_f: 34 }, o, { f: { to: [712, 292], hand: 'open', front: true, turn: -14 }, n: { to: [1000, 372] } }).put();
  return C.svg();
};
