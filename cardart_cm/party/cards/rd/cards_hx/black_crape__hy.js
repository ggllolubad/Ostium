'use strict';
// Black Crape (hx-J 2026-12-22). A street before a draper's shop at noon. From the right she has thrown a bolt of black mourning crape, keeping its loose end in her fist -> it unrolls through the air in one high falling arc, the roll dropping toward the foe -> which gives ground, an arm flung up over its face. It has not touched it.
// Anchor: the black arc against the pale wall. Layers: street -> foe -> crape, roll -> her -> fist over the end.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('black_crape', { land: [460, 170] }), lit = '#fff4dc'; require('../parts_pvr').patched('./parts_hx4', [
    // the braces first, so that post and rail lie over their ends; and worn boards underfoot (her shop's front, open to the walk): cobbles read as a street indoors
    [" T([842, 170], [930, 36], 16, 9); T([548, 170], [470, 36], 16, 8);", ''], ['  T([-10, 26], [1130, 18], 30, 4);', '  T([828, 186], [944, 10], 16, 9); T([562, 186], [456, 10], 16, 8); T([-10, 26], [1130, 18], 30, 4);'],
    ["U.cobbles(C, { gy, col: ['#8c8474', '#6c6458'], L: [520, 360], lit: '#fff4d8', seed: 9, h0: 9, grow: 1.24, deep: 170 });", "{ const c = E3.cam(C, { v: [520, 220], H: 1.5, F: 520, L: [0.2, 2.4, 2.6], R: 7, warm: '#fff0cc', cold: '#1c1612', amb: 0.45 }); C.raw(`<rect x=\"-10\" y=\"${gy}\" width=\"1140\" height=\"170\" fill=\"#5c4c3a\"/>`); c.tiled([-7, 0, 1], [14, 0, 0], [0, 0, 2.22], 44, 1, '#94805f', { brick: false, seed: 5, vary: 0.14, w: 2.4 }); }"]]).draperStreet(C);
  H.shade(C, 230, 592, 150, 15, 0.85); const M = Y.foe(C, [[232, 588], [228, 502], [218, 418], [198, 342], [174, 302]], 0.86, 1, { L: [560, 40], lit, eyes: 'wide', seed: 5, rimW: 4, head: -10 }); J.up(C, M, [176, 382], [118, 438], [92, 362], true); M.cleaver([238, 378], [300, 416], [312, 342], -80, -1, 0.95);
  const s = 1.02, o = { at: [900, 384], scale: s, mirror: true, hide: ['pin', 'poppet'] }, g = [722, 210], R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 12, head: -12, skirt: 22 }, o, { n: g, f: [752, 354], feet: { n: [800, 564], f: [984, 562] } }, { back: 24 });
  J.crapeRun(C, [g, [664, 138], [580, 96], [496, 90], [434, 128], [408, 196]], [-46, 34], 27, { g: 0.32 });
  H.shade(C, 780, 590, 70, 9, 0.8); H.shade(C, 964, 588, 70, 9, 0.8); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); require('../parts_hxz').firmFeet(C, R);
  J.crapeSlack(C, g, [752, 354]); R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
