'use strict';
// Late Blow (OR, 2026-12-23). A clock-maker's yard on a cold clear morning, the great dial on the wall well past the hour. The foe has already swung and missed: its cleaver hangs low -> now, late, her own blow arrives: a clock-tower's long striking hammer comes over in both her fists and lands on its hood, which gives under it.
// Anchor: the hammer's hit. Layers: yard, dial -> foe -> fall of the hammer -> her far arm -> her -> hammer -> near fist -> hit.
const OF = require('../parts_orf'), { K, A, PV, N, Q, U, hy, INK, line, S, foe, L2, SOFT, rng, path, clip } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_late_blow', { land: [724, 190] }), lit = '#f4f0e4'; OF.swapRaw(C, () => N.clockYard(C, { dial: null }), z => /fill="#7c8aa0"|M640,220V110L652,40/.test(z), () => { OF.snowPeaks(C, [[190, 196], [290, 118], [352, 160], [440, 104], [520, 158], [580, 132], [660, 176], [760, 122], [830, 158], [930, 84], [1020, 142], [1080, 110], [1150, 150]], 226, { seed: 6, col: '#98a4b4', shade: '#74829a' }); OF.snowPeaks(C, [[190, 170], [250, 150], [340, 184], [430, 176], [560, 66], [636, 132], [690, 108], [780, 176], [860, 188], [960, 150], [1060, 184], [1150, 160]], 230, { seed: 9 }); });
  require('../parts_orz').clockTurret(C, [986, 226], 108);
  const F = foe(C, [806, 640], 1.02, -1, { L: [520, 120], lit, head: 24, bend: [-10, -4, -8, 6, 26], near: { el: [64, -206], wr: [128, -262], hand: 'open' }, seed: 5, glow: 0.2 });
  F.back([-132, -236], [-150, -184], null); OF.heldCleaver(C, F.M, F.z(-152, -178), 84, { k: 1, sd: -1, wk: 0.86, gap: 34, rim: '#d8d0c0' });
  const bt = [238, 402], hd = [738, 142], P = t => L2(bt, hd, t), g1 = P(0.24), g2 = P(0.46);
  for (const [q, w0, o] of [[[[430, -40], [560, -10], [650, 34], [716, 96]], 24, 0.5], [[[490, -40], [600, 0], [690, 40], [748, 92]], 12, 0.4]]) C.raw(`<path d="${A.ribD(q, [1, w0 * 0.4, w0 * 0.8, w0], 40, 0, 3)}" fill="#ffffff" opacity="${o}"/>`);
  const lt = { dx: 6, dy: 5, rim: lit }, R = Q.seer(C, { at: [196, 520], scale: 1.36, torso: 14, head: 0, lit: lt }, { n: { to: g1, hand: 'fist', abs: -102, dir: [0.2, 1] }, f: { to: g2, hand: 'fist', abs: -100, dir: [0.3, 1] } });
  R.draw(); const H0 = require('../parts_sh1').halo;
  // the hammer goes on without a halo: her light must not wash out the hood it lands on
  lt.dx = 1.5; lt.dy = 1.5; H0(C, 0, () => { K.lit(C, () => N.longHammer(C, bt, hd, 66), { dx: 2, dy: 2, rim: lit, solid: 1 }); clip(C, 'M404,230H560V520H404Z', () => R.wrap(() => R.arm('f'))); clip(C, 'M290,250H420V560H200V420Z', () => R.wrap(() => R.arm('n'))); });
  // the hit: the crown of the hood pushed in under the head, three short hard lines each side
  for (const [q, w] of [[[[822, 158], [846, 148], [872, 148]], 5], [[[826, 178], [850, 180], [868, 188]], 4]]) { line(C, q, w + 5, INK); line(C, q, w, '#fff6dc'); }
  return C.svg();
};
