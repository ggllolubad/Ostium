'use strict';
// Chimney Corner. He and the Duelist sit on the settle inside a hearth as deep as a room, his palm to the blaze; out of the dark room a foe reaches in after them, and in the light of that fire its arm begins to smoke.
// Anchor: the smoking arm at the edge of the light. Layers: hearth, fire -> Duelist, him on the settle -> foe at the left, its arm -> smoke -> lintel.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
module.exports = () => { const C = hy.card('ve_stand_near', { land: [360, 300] }), lit = '#ffb468', h = G.inglenook(C, {}), hw = { k: 1.12, tint: [1.06, 1, 0.9] };
  const D = BM.duel(C, { torso: 0, head: 4 }, { at: [984, 412], scale: 0.86, mirror: true, hide: ['rapier', 'dagger', 'cape', 'sash_n'] }, { n: [886, 382], f: [880, 330], feet: { n: [874, 548], f: [844, 542] } }, { lit, dx: 5 }); BM.shade(C, 880, 562, 90); V.clipIn(C, 'M-10,-10H1130V436H1000V640H-10Z', () => C6.inked(C, () => D.put(), hw));
  const R = M.monk(C, { torso: 4, head: 2 }, { at: [772, 408], scale: 0.86, mirror: true, lit: { dx: 5, rim: lit }, legs: { n: { a: [716, 544] }, f: { a: [664, 540] } } }, { n: { to: [672, 392], open: true, view: 'back', point: 200, bend: 1, drop: 36, curls: [0.2, 0.24, 0.3, 0.36] }, f: { to: [622, 296], open: true, view: 'palm', point: 236, bend: 1, drop: 34, curls: [0.1, 0.12, 0.2, 0.3] } });
  R.shadow(690, 566, 110); C6.inked(C, () => R.draw(), hw);
  C.raw(`<rect x="-10" y="-10" width="420" height="640" fill="${G.grad(C, [[0, '#050304', 0.96], [0.45, '#050304', 0.7], [1, '#050304', 0]], { x1: 0, x2: 330, y2: 0 })}"/>`); h.front();
  const F = B.foe(C, [140, 700], 632, 1, { bend: [-20, -6, 0, 16, 34], dy: [0, 0, 0, 4, 8], head: 6, L: [470, 420], lit, eyes: 'open', seed: 5 }), el = [262, 320], wr = [362, 262];
  V.dagger(C, F, F.sh(-1), [22, 330], [52, 214], -82, 138, 0.95);
  V.foeArm(C, F, F.sh(1), el, wr, { open: -22, curl: 0.3 }, 0.92);
  
  // the sleeve chars where the firelight lies on it, and smokes
  for (const [q, w] of [[[[274, 344], [290, 334], [303, 330]], 9], [[[314, 322], [326, 314], [334, 311]], 6], [[[346, 303], [358, 294], [366, 286]], 7]]) G.torn(C, () => { G.L(C, q, w, '#b83c12', 0.95); G.L(C, q, w * 0.5, '#ffa040', 1); G.L(C, q, w * 0.2, '#fff0b0', 1); }, { k: 14, freq: 0.07, seed: w }); PV.halo(C, [320, 316], 70, 0.45, '#ff7a24');
  C6.softSmoke(C, [[296, 288, 20], [330, 268, 26], [366, 244, 26], [312, 240, 34], [350, 214, 36], [392, 206, 26], [306, 190, 38], [346, 166, 44], [390, 158, 34], [320, 124, 44], [372, 108, 44], [414, 116, 30]], { cols: ['#4a4040', '#a89c98', '#f0e6da'], op: 0.86, tear: 70, seed: 5 });
  C6.wisp(C, [[340, 262], [352, 224], [338, 190], [352, 150]], 8, { op: 0.6, seed: 4 });
  for (const [x, y] of [[300, 290], [330, 274], [270, 310], [356, 250], [318, 226]]) C.raw(`<circle cx="${x}" cy="${y}" r="2.6" fill="#ffc060"/>`);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
