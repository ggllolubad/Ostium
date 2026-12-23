'use strict';
// Pack Ice (repair 2026-12-22). A frozen sea: slabs of ice have heaved up on edge before the Bulwark, higher than a man, thick, blue in their
// depths, snow on their ledges -> a foe's axe has bitten into the nearest and stuck; it hauls on the haft and cannot get it out.
// Seen from behind the foe. Anchor: the bite in the big slab's face. Layers: sea -> him behind -> far slabs -> axe -> big slab over its edge -> foe's arms, foe.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K, D = W.D;
module.exports = () => {
  const C = hy.card('bw_glacier_wall', { land: [560, 260] }), L = [330, 200], r = PV.rng11(6), S = (q, t, o) => W.iceSlab(C, q, t, Object.assign({ L }, o));
  W.frozenSea(C);
  // him, behind the wall: braced, mace up over it
  const R = W.him(C, { torso: 14, head: 4 }, { at: [930, 372], scale: 0.86, mirror: true, hide: ['thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'], lit: { rim: '#d8ecf4' } }, { n: { to: [1000, 264], mace: true, grip: -100, len: 1.4, bend: -1 }, f: { to: [800, 250], open: true, len: 1.45, bend: 1, spread: 0.4 } }); R.draw();
  S([[1010, 600], [1000, 430], [1040, 350], [1100, 372], [1150, 330], [1150, 610]], [-26, -14], { seed: 8, snow: [[[1004, 420], [1044, 350], 10], [[1044, 350], [1104, 370], 12]] });
  S([[596, 590], [560, 420], [600, 300], [668, 250], [724, 330], [742, 600]], [24, -12], { seed: 5, snow: [[[602, 296], [670, 248], 12]] });
  // the big slabs
  S([[760, 604], [736, 470], [770, 330], [838, 268], [930, 300], [1000, 420], [1010, 604]], [-30, -18], { seed: 12, cracks: 3, snow: [[[772, 326], [840, 266], 15], [[842, 266], [930, 298], 15]] });
  // the axe, struck down into the edge of the big one: the ice closes over its bit
  const eye = [440, 232], ha = [312, 432], at = t => [ha[0] + (eye[0] - ha[0]) * t, ha[1] + (eye[1] - ha[1]) * t], grip = at(0.12), hold2 = at(0.42), X = W.battleAxe(C, ha, eye, { sd: 1, W: 96 }), bite = X.P(0.02, 1.02);
  const big = [[520, 604], [470, 470], [478, 330], [bite[0] - 14, bite[1] + 34], [bite[0] - 2, bite[1] + 4], [bite[0] - 22, bite[1] - 40], [556, 170], [636, 96], [716, 128], [768, 262], [800, 430], [800, 604]]; S(big, [34, -20], { seed: 21, cracks: 1, snow: [[[560, 166], [638, 94], 17], [[640, 96], [716, 126], 16]] });
  C.raw(`<path d="${D([[bite[0] - 24, bite[1] - 34], [bite[0] + 4, bite[1] + 2], [bite[0] - 16, bite[1] + 32]], false)}" stroke="#06182c" stroke-width="9" fill="none" stroke-linejoin="round"/>`);
  for (const [a, l, k] of [[-34, 130, 0.9], [22, 190, 1.1], [66, 120, 0.9], [-66, 60, 0.7]]) { let p = [bite[0], bite[1]], q = [p], t = a * Math.PI / 180; for (let j = 0; j < 7; j++) { t += (r() - 0.5) * 1.1; p = [p[0] + Math.cos(t) * l / 7, p[1] + Math.sin(t) * l / 7]; q.push(p); } for (let j = 0; j < 7; j++) { const w = k * 4.6 * (1 - j / 7.4); C.raw(`<path d="M${q[j].map(f)}L${q[j + 1].map(f)}" stroke="#0a2c50" stroke-width="${f(w * 1.9)}" opacity="0.7" transform="translate(2,3)" stroke-linecap="round"/><path d="M${q[j].map(f)}L${q[j + 1].map(f)}" stroke="#f8ffff" stroke-width="${f(w)}" stroke-linecap="round"/>`); if (j === 2 || j === 4) { const b = t + (j === 2 ? 0.7 : -0.8), e = [q[j][0] + Math.cos(b) * l * 0.2, q[j][1] + Math.sin(b) * l * 0.2]; C.raw(`<path d="M${q[j].map(f)}L${e.map(f)}" stroke="#eafaff" stroke-width="${f(w * 0.5)}" stroke-linecap="round"/>`); } } }
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.9 + r() * 0.75), k = 30 + r() * 110, p = [bite[0] + Math.cos(a) * k, bite[1] + Math.sin(a) * k], z = 4 + r() * 9; C.raw(`<path d="${D([0, 1, 2, 3].map(j => { const b = j / 4 * 6.28 + r(); return [p[0] + Math.cos(b) * z * (j % 2 ? 0.6 : 1.1), p[1] + Math.sin(b) * z * 0.8]; }))}" fill="#c8ecf8" stroke="#123050" stroke-width="2"/>`); }
  // broken blocks along the foot
  S([[430, 612], [440, 560], [500, 536], [560, 566], [574, 612]], [16, -12], { seed: 31, cracks: 0, snow: [[[442, 558], [502, 534], 8]] }); S([[610, 616], [600, 572], [664, 540], [736, 560], [752, 616]], [16, -12], { seed: 33, cracks: 1, snow: [[[604, 570], [666, 538], 8]] }); S([[840, 616], [862, 560], [930, 548], [984, 616]], [-14, -10], { seed: 35, cracks: 0 });
  // the foe, seen from behind, hauling back with both hands
  PV.cloak(C, { spine: [[250, 640], [232, 560], [204, 470], [168, 390], [150, 346]], k: 1.16, face: 1, head: -8, rear: true, L, lit: '#d8ecf4', seed: 6, glow: 0.16, far: { el: [318, 318], wr: hold2, hand: 'fist', sh: [230, 400] }, near: { el: [286, 506], wr: grip, hand: 'fist', sh: [190, 470] }, nearTop: true });
  return C.svg();
};
