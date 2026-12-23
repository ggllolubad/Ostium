'use strict';
// Dread Vision (urgent batch 2026-12-22). The top of a burial hill by night. Facing us across the grave-grass she flings one side of her cloak wide -> its night lining opens like a window -> in it, small stars round it, the
// foe itself lies in an open coffin between two candles, its eyes shut -> the foe, seen from behind and close, rears back from its own burial. Anchor: the cloak's lining.
// Layers: hill -> her -> lining, coffin, folds, hem -> her arms -> the foe's back.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_dread_vision', { land: [640, 300] }), r = PV.rng11(8); X.hillGrave(C);
  const o = { at: [936, 470], scale: 1.36, mirror: true }, fF = [642, 118], fN = [862, 282], R = O.orac(C, 'oracle', { torso: 2, head: 6 }, o, { n: fN, f: fF }); PV.halo(C, [660, 340], 380, 0.5, '#8a78e0'); R.draw({ near: false });
  // the cloak: from her fist down and out to the left, its foot blown toward the foe, back in to her side
  const q = [[640, 104], [700, 128], [780, 176], [858, 214], [890, 300], [900, 420], [884, 560], [820, 588], [740, 574], [660, 596], [570, 570], [486, 584], [466, 480], [500, 360], [560, 230], [604, 140]], d = smooth(q, true, 0.75), id = 'dv' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath><radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="672" cy="380" r="330"><stop offset="0" stop-color="#5a58c0"/><stop offset="0.5" stop-color="#2a2a78"/><stop offset="1" stop-color="#0c0c2c"/></radialGradient>`); C.raw(`<path d="${d}" fill="url(#${id}g)" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><g clip-path="url(#${id})">`);
  for (let i = 0; i < 90; i++) { const x = 470 + r() * 430, y = 110 + r() * 480, z = r(); C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + z * z * 2.4)}" fill="#f0ecff" opacity="${f(0.4 + z * 0.6)}"/>`); }
  // what it shows: cut earth, the coffin, the foe in it
  C.raw(`<path d="${smooth([[540, 250], [640, 214], [760, 232], [806, 330], [800, 470], [770, 560], [600, 566], [540, 470], [520, 350]], true, 0.7)}" fill="#1c1418" stroke="#8a7898" stroke-width="3" opacity="0.92"/>`); for (let i = 0; i < 40; i++) { const a = r() * 6.28, k = 0.9 + r() * 0.2, x = 664 + Math.cos(a) * 138 * k, y = 396 + Math.sin(a) * 170 * k; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4 + r() * 9)}" ry="${f(3 + r() * 5)}" fill="${r() < 0.5 ? '#4a3a40' : '#2c2028'}" stroke="#0c0810" stroke-width="1.6"/>`); }
  PV.halo(C, [664, 380], 170, 0.6, '#e8dcff'); X.openCoffin(C, [664, 396], 1.0, -5, Q => { const c = PV.cloak(C, { spine: [Q(0, 146), Q(0, 90), Q(0, 30), Q(0, -26), Q(2, -56)], k: 0.52, face: -1, head: 4, L: [600, 250], lit: '#e8e0ff', eyes: 'shut', seed: 5, glow: 0.25, shadow: false, hem: false, rimW: 2.6 }); for (const s of [-1, 1]) PV.sleeve(C, Q(34 * s, -20), Q(40 * s, 34), Q(-6 * s, 26 + s * 6), 0.5, { col: c.col, rim: c.rim, op: 0.9, hand: 'fist', drop: 4, lw: 2.2 }); });
  W.taper(C, [560, 470], 46, 9); W.taper(C, [776, 456], 46, 9);
  // folds over the picture: it is cloth
  for (const [a, b, c, w] of [[[646, 116], [590, 330], [540, 590], 20], [[652, 118], [676, 230], [662, 200], 14], [[690, 128], [800, 330], [838, 590], 22], [[760, 170], [862, 340], [876, 560], 18], [[640, 116], [540, 300], [482, 560], 16]]) { X.line(C, [a, b, c], w, '#05051a', 0.5, 'filter="url(#soft)"'); X.line(C, [[a[0] - 7, a[1]], [b[0] - 9, b[1]], [c[0] - 9, c[1]]], 3, '#a8a0f0', 0.5); }
  C.raw(`</g><path d="${d}" fill="none" stroke="#d8ccff" stroke-width="4" stroke-linejoin="round" opacity="0.85"/>`);
  X.body(C, smooth([[620, 102], [668, 104], [790, 166], [872, 206], [868, 232], [780, 194], [690, 144], [640, 128]], true, 0.7), { col: '#3a3444', dark: '#0c0a10', lite: '#c8bce0', w: 4.5, r: 7 }); K.lit(C, () => { R.topF(); }); R.topN(); K.lit(C, () => R.F.top(['hand_n']));
  // the foe, from behind
  const M = PV.cloak(C, { spine: [[250, 800], [246, 660], [226, 520], [184, 400], [130, 320]], k: 1.3, w: [102, 96, 92, 92, 44], face: 1, head: -8, L: [640, 330], lit: '#b8b0f4', seed: 6, rear: true, glow: 0.14 }); PV.sleeve(C, [270, 420], [392, 470], [400, 316], 1.16, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 0, flip: true, lw: 3.4 }); PV.sleeve(C, [110, 440], [40, 540], [60, 640], 1.2, { col: M.col, rim: M.rim, op: 0.8, hand: 'fist', lw: 3.2 });
  return C.svg();
};
