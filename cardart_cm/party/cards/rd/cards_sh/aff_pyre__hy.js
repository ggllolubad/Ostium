'use strict';
// Ash-Mark (SC, 2026-12-23; F3 repair). The choir aisle of the burning cathedral. A tall foe has laid its hand on the Vessel in passing: the print of that long thin hand stands on the breast of his pale habit in black ash -> the hand itself, the same shape, is just drawing back from it, grains still between the two -> the print smokes; he looks down at it, his own hands out of the picture.
// Close. Anchor: print and hand, one gap. Layers: aisle -> foe -> him -> print -> foe's arm, hand -> grains, smoke.
const K = require('../r2kit'), M = require('../parts_ve4'), J = require('../parts_wo5'), A5 = require('../parts_al5'), X = require('../parts_sh3'), N = require('../parts_fxc'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_pyre', { land: [430, 480], course: 'void' });
  J.pyreNave(C, { v: [800, 250], H: 1.5, F: 600, xw: 2.0, zs: [3.0, 4.6, 6.4, 8.6], zb: 10.5, sp: 2.1, tp: 3.2, h: 4.4, L: [0.2, 1.8, 4.4], lance: [[0, 0.8, 3.9]], seed: 9 });
  const rim = '#cdb6ee', F = H.foe(C, [946, 1150], 1060, { k: 1.56, face: -1, mark: 'none', bend: [0, 0, 6, 10, -10], head: -4, L: [560, 200], lit: rim, eyes: 'wide', seed: 6, far: null, shadow: false }), sh = F.at(24.4, 0.1);
  const s = 2.0, R = M.monk(C, { torso: -4, head: 30 }, { at: [330, 770], scale: s, legs: null, lit: { dx: -5, dy: 4, rim: '#d8c0ff' } }, { n: { to: [210, 1000], bend: 1, grip: 90 }, f: { to: [420, 1010], bend: 1, grip: 90 } });
  X.halo(C, 0.2, () => R.draw());
  N.longPrint(C, [404, 588], -86, 1.22, { fall: 120 });
  const w = [640, 548], c0 = [716, 552], e = [846, 562]; N.longHand(C, w, -99, 1.3, { rim, dust: 170, lw: 3, from: [c0[0] + 20, c0[1]] });
  A5.foeArm(C, F, sh, e, c0, 1.5, { hand: null, lw: 3.6, r: [38, 32, 23] }); N.cuff(C, [c0[0] - 8, c0[1]], 181, 35, { rim, col: '#0c0a0a' });
  N.grains(C, [450, 470], [600, 480], 150, { w: 150, sag: 70, seed: 5 });
  G1.gasDrift(C, [], [[[[440, 440], [486, 396], [482, 340], [512, 270], [500, 180], [530, 90]], [4, 10, 15, 14, 16, 5]]], { cols: ['#4a4552', '#151318', '#9c94a4'], seed: 6, thin: 0.36, op: 0.9 });
  const d = -40; G.path(C, X.S([[424 + d, 270], [432 + d, 263], [442 + d, 265], [448 + d, 273], [440 + d, 275], [431 + d, 274]], true, 0.8), '#7c5e4c'); G.line(C, [[424 + d, 271], [433 + d, 275], [442 + d, 277], [448 + d, 274]], 2.4, '#22120c', 0.95); C.raw(`<circle cx="${441 + d}" cy="278" r="2.6" fill="#1a100c"/>`);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
