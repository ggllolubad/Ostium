'use strict';
// Unmaking (OR, 2026-12-23). A tailor's shop by lamplight. She has found the loose end of the wire in the hem of the foe's mail shirt and draws it out hand over hand, between finger and thumb -> the shirt comes undone from the hem up, ring by ring, the wire still kinked where it was rings -> a ragged gap climbs its side; the foe throws up both hands.
// Anchor: the shirt. Layers: shop -> foe -> shirt, sleeves, hood again -> wire, sprung rings -> her far hand on the wire -> her -> wire, her near hand.
const { K, PV, X, Y, U, N, Q, hy, f, smooth, INK, tailorShop } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_unmaking', { land: [330, 440] }), L = [590, 90], lit = '#ffe0a8'; tailorShop(C); PV.cageLantern(C, [590, -22], 0.7, 0, { glow: 300 });
  const F = [[[262, 700], [262, 590], [262, 470], [268, 350], [280, 272]], 1.12, 1, { L, lit, eyes: 'wide', seed: 5, head: 14, rimW: 4, glow: 0.14 }], M = Y.foe(C, ...F);
  M.arm([196, 362], [92, 392], [66, 268], 'open'); M.arm([338, 366], [440, 384], [462, 262], 'open', true);
  // the mail shirt: short sleeves, then the body, its hem eaten away toward her
  const mo = { r: 7.5, L: [560, 150], R: 620, lit: '#eef4f8', mid: '#a4aeb8', base: '#14171a', bend: 0.1 }, rim = d => { C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c8d2da" stroke-width="2.6" stroke-linejoin="round"/>`); };
  for (const q of [[[214, 312], [176, 322], [132, 350], [108, 366], [118, 412], [138, 424], [186, 408], [214, 398]], [[322, 312], [364, 330], [404, 346], [420, 356], [410, 402], [396, 414], [356, 404], [322, 398]]]) { const d = N.S(q, 0.5); PV.mail(C, d, [90, 290, 440, 440], mo); rim(d); }
  const hem = [[366, 446], [356, 436], [348, 452], [338, 446], [330, 468], [318, 462], [308, 486], [296, 480], [286, 506], [272, 500], [262, 524], [246, 520], [234, 540], [212, 538], [190, 546], [160, 544]], bd = 'M' + [[190, 318], [226, 302], [262, 314], [306, 314], [340, 306], [362, 326], [370, 380], ...hem, [158, 440], [166, 380]].map(e => e.join(',')).join('L') + 'Z'; PV.mail(C, bd, [140, 290, 390, 560], mo); rim(bd);
  N.clip(C, smooth([[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [42, -130], [62, -98], [69, -54], [60, -8], [38, 26], [0, 38]].map(e => M.H(...e)), true, 0.85), () => Y.foe(C, ...F));
  // the wire
  const W1 = (q, w) => { X.line(C, q, w + 4, INK); X.line(C, q, w, '#aab4be'); X.line(C, q.map(e => [e[0] - 0.7, e[1] - 1]), w * 0.36, '#ffffff'); }, g = [524, 562]; for (const [q, R0, t] of [[[[308, 486], [318, 516], [330, 534]], 6, 4], [[[262, 524], [266, 548], [280, 566]], 6, 4], [[[338, 448], [352, 474], [370, 486]], 6, 4]]) N.springWire(C, q, { R0, turns: t, w: 3.2 });
  C.raw('<ellipse cx="500" cy="594" rx="92" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>'); N.springWire(C, [[296, 482], [312, 530], [352, 576], [410, 592], [440, 588]], { R0: 7, turns: 13, w: 3.2 }); for (const [x, y, rx, ry, t0] of [[486, 586, 56, 14, 0.2], [514, 580, 48, 13, 1.4], [494, 572, 40, 12, 2.8], [520, 566, 34, 10, 4], [500, 560, 26, 8, 5]]) { const q = Array.from({ length: 41 }, (_, i) => { const t = t0 + i / 40 * 6.6; return [x + Math.cos(t) * rx + Math.sin(i * 1.9) * 4, y + Math.sin(t) * ry + Math.cos(i * 1.9) * 3]; }); W1(q, 3.2); }
  for (const [x, y, z, k] of [[350, 520, 8, 20], [390, 548, 9, 140], [322, 566, 8, 250], [428, 526, 7, 60], [372, 590, 9, 310], [300, 594, 7, 190]]) N.openRing(C, [x, y], z, k);
  const p2 = [636, 436], p1 = [690, 318], R = Q.seer(C, { at: [884, 562], scale: 1.4, mirror: true, torso: 2, head: 4, lit: { dx: 6, dy: 5, rim: lit } }, { n: { to: p1, hand: 'pinch', dir: [0.2, 1] }, f: { to: p2, hand: 'pinch', dir: [0, 1] } });
  R.draw(); W1([g, [572, 520], p2, [664, 380], p1, [708, 330], [718, 372], [712, 414]], 3.4); K.lit(C, () => { R.over('f', ['index']); R.over('n', ['index']); }, { dx: 2, dy: 2, rim: lit, solid: 1 });
  return C.svg();
};
