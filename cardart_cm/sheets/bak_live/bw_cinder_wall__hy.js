'use strict';
// Cinder Wall (repair 2026-12-22). A burnt village: he sets his shoulder to his door and heaves it into a high bank of black clinker, fire in its
// gaps, piling it up before him -> it covers him to the chest -> beyond it two foes twist away and shield themselves from the heat.
// Anchor: the bank's crest. Layers: village -> foes -> him -> door -> far hand on the door's edge -> bank -> ash.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_cinder_wall', { land: [620, 400] }), r = PV.rng11(5), L = [640, 420], lit = '#ffa050';
  W.burntVillage(C, { gy: 462 });
  PV.cloak(C, { spine: [[1000, 610], [1010, 530], [1030, 450], [1052, 384], [1062, 344]], k: 0.8, face: -1, head: 22, L, lit, eyes: 'shut', seed: 8, glow: 0.25, near: { el: [964, 380], wr: [972, 288], hand: 'open', sh: [1026, 400] } });
  PV.cloak(C, { spine: [[812, 616], [828, 536], [862, 456], [906, 392], [934, 356]], k: 0.98, face: -1, head: 30, L, lit, eyes: 'wide', seed: 4, glow: 0.25, near: { el: [806, 404], wr: [812, 302], hand: 'open', sh: [890, 424] }, far: { el: [990, 470], wr: [1016, 550], hand: 'open', sh: [930, 420] } });
  const R = W.him(C, { torso: 24, head: -8 }, { at: [196, 346], scale: 0.96, feet: { n: [54, 556], f: [246, 560] } }, { n: { to: [392, 330], open: true, curl: 0.35, len: 1.4, bend: 1 }, f: { to: [392, 204], open: true, curl: 0.3, len: 1.4, bend: 1 } });
  R.shadow(604); R.draw();
  W.doorAt(C, [444, 344], 9, 0.86); R.top('n', ['fore', 'hand']);
  W.clinker(C, [[352, 480], [386, 370], [430, 290], [500, 250], [576, 262], [648, 254], [704, 320], [748, 410], [784, 506]], 588, { size: 66, spread: 50, seed: 7, mid: () => PV.flames(C, [[488, 300, -84, 70, 20], [536, 268, -98, 92, 24], [590, 272, -82, 104, 26], [656, 270, -92, 84, 21], [716, 360, -80, 64, 16], [436, 372, -96, 50, 14]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: i % 2 ? 8 : -8, ph: i })), {}) });
  // ash and a few cinders on the wind
  for (let i = 0; i < 90; i++) { const x = 380 + r() * 720, y = 40 + r() * 420, z = 1.4 + r() * 3.4, a = r() * 180; C.raw(`<path d="M${f(-z)},0L${f(-z * 0.2)},${f(-z * 0.7)}L${f(z)},${f(-z * 0.1)}L${f(z * 0.3)},${f(z * 0.6)}Z" transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" fill="${r() < 0.6 ? '#a89c90' : '#6a625c'}" opacity="0.75"/>`); }
  for (const [x, y, z] of [[600, 190, 4], [660, 230, 3], [540, 150, 3], [720, 270, 4], [760, 180, 3]]) PV.fleck(C, [x, y], z, [0.4, -1]);
  return C.svg();
};
