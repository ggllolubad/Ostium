'use strict';
// Smoke the Witch (redrawn 2026-12-23). Inside an old barn, the day falling through the cracks. On a bed of coals he has laid green wood, leaves still on it: it does not burn, it smokes -> he lays on another bough -> the smoke rolls off it, thick and low, and closes over the foe at the left, that has come out of its corner bent double, a sleeve to its mouth, the other hand feeling for the wall.
// 3D: he stands at the right, facing left; the coals between them, nearer to us. Layers: barn -> smoke behind -> foe -> smoke before its body -> him -> wood in the coals, fire -> bough, fists.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_smoke_the_witch', { land: [600, 540] }), lit = '#ffbe78', L = [600, 520], r = A.rng11(5), s = 0.96; A.barn(C, { seed: 6, L: [700, 300], posts: [420], shafts: [120, 700, 930], base: [84, 66, 48] }); C.raw(`<rect x="-10" y="520" width="1140" height="110" fill="${G.lg(C, [[0, '#2a1c12', 0], [0.4, '#2a1c12', 0.95], [1, '#140c08']])}"/>`); A.halo(C, [610, 540], 380, 0.7, '#ff8a34');
  const smoke = (pts, w0, w1, op, sd, licks = []) => A.steamJet(C, pts, w0, w1, { op, col: '#a8a298', cool: '#6c675f', hot: '#e8b078', seed: sd, licks });
  smoke([[600, 500], [560, 400], [450, 300], [300, 210], [120, 170], [-60, 150]], 40, 120, 0.85, 4, [[0.4, 120, -60], [0.6, 130, 70], [0.75, 120, -80]]); smoke([[650, 490], [640, 370], [560, 240], [400, 120], [200, 60], [-40, 40]], 34, 110, 0.7, 8, [[0.5, 110, 60]]);
  // the foe, doubled over
  G.soft(C, 270, 604, 150, 12, 0.7); const M = Y.foe(C, [[236, 690], [226, 580], [234, 470], [268, 378], [300, 328]], 1.02, 1, { L, lit, eyes: 'open', seed: 9, head: 14, rimW: 4.4, alw: 4.2, glow: 0.12 }); M.arm([236, 392], [126, 440], [72, 350], 'open', true);
  smoke([[560, 520], [470, 500], [350, 520], [210, 500], [60, 520], [-60, 500]], 24, 60, 0.42, 12);
  C.raw('<path d="M300,366L356,378L352,446L312,446Z" fill="#0b0908"/>'); M.arm([262, 408], [318, 520], [392, 420], 'fist');
  smoke([[540, 440], [420, 330], [250, 262], [80, 270], [-60, 250]], 22, 54, 0.4, 15);
  // the coals, the green wood lying in them, small fires at its underside
  const o = { at: [890, 398], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: 16, head: 14 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [960, 602], f: [826, 604] } }), g = [742, 404], g2 = [800, 330]; for (const x of [960, 826]) G.soft(C, x - 8, 614, 54, 7, 0.7);
  A.coalBed(C, [596, 572], 380, 62, { seed: 6, size: 17 }); for (const [a, b, w, sd] of [[[442, 536], [700, 500], 24, 3], [[486, 560], [748, 556], 27, 5], [[470, 508], [688, 540], 20, 8]]) S.bough(C, a, b, w, { seed: sd, n: 7, leaf: 22, bend: 8, bare: 0.45 });
  for (const [x, y, w, h, sd] of [[500, 582, 60, 44, 3], [592, 588, 76, 56, 6], [690, 580, 54, 42, 9]]) S.onFire(C, [x, y], w, h, { n: 2, seed: sd, char: false }); for (const [x, y, sd] of [[470, 520, 2], [530, 500, 5], [650, 496, 7]]) S.fume(C, [x, y], 80, { seed: sd, w: 12, op: 0.5, lean: -0.5, col: '#b8b0a4' });
  const him = x => G.man(C, F.pose, { ...o, ...x }, { f: { to: g, hand: 'fist', grip: 152 }, n: { to: g2, hand: 'fist', grip: 152 }, mid: H => { if (!x.only) { H.arm('f'); H.hand('f'); } H.card(() => { if (x.only) { S.bough(C, [852, 296], [628, 470], 19, { seed: 12, n: 10, leaf: 27, bend: -8, bare: 0.42 }); PR.gloveFist(C, g, 142, 1.12, { fa: -20 }); } }); H.arm('n'); H.card(() => PR.gloveFist(C, g2, 142, 1.12, { fa: -10 })); } }).put(); him({}); him({ only: 'upper', glow: 0 });
  return C.svg();
};
