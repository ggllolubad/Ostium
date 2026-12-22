'use strict';
// Stall (urgent2, second try 2026-12-22). A stable by lantern light. A foe has struck through the stall doorway -> she throws her whole weight on the edge of the heavy sliding door and slams it along its rail onto the blade -> the great cleaver is caught fast between the door's edge and the post, wood splitting round it; all we see of the foe is a black glove
// on the handle in the gap. No rope. Anchor: the cleaver in the gap. Layers: stable -> dark gap, sleeve, glove -> cleaver -> post -> door, its split edge -> her, fists on the door.
const K = require('../r2kit'), PV = require('../parts_pv'), HX = require('../parts_hx'), H2 = require('../parts_hx2'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stall', { land: [740, 290] }), r = PV.rng11(6), lit = '#ffd8a0'; H2.stable(C, { L: [430, 80] });
  // the stall's front: post at the right, lintel, boards beyond it; the doorway dark
  C.raw(`<rect x="330" y="86" width="500" height="560" fill="#0c0807"/>`); PV.halo(C, [790, 300], 160, 0.35, '#8a6a58');
  // the foe's arm in the gap, blade through it
  const u = [Math.cos(188 / 57.2958), Math.sin(188 / 57.2958)], w = [816, 318];
  Y.plankLeaf(C, [806, 100, 650], [510, 96, 656], { n: 5, lit, t: 26 }); for (const x of [572, 744]) { X.body(C, `M${x - 13},62L${x + 13},62L${x + 13},176L${x - 13},176Z`, { col: '#4a4e54', dark: '#101114', lite: '#e8d8c0', w: 4.4, r: 4 }); Y.nail(C, [x, 120], 0.8); Y.nail(C, [x, 156], 0.8); }
  for (const s of [0, 1]) X.block; const M = { col: '#0c0908', rim: '#e8b888' }; PV.sleeve(C, [892, 540], [884, 410], [834, 330], 1.1, { col: M.col, rim: M.rim, op: 0.95, hand: null, drop: 0, lw: 3.6 });
  const c = HX.steelCleaver(C, w, u, -1, 1.95); PV.gripFist(C, [w[0] + 26, w[1] + 4], u, 1.15, { col: '#0c0908', rim: '#ffd0a0', op: 0.95 });
  // splinters where the door has bitten
  W.chips(C, [806, 240], -100, 9, { spread: 120, R: 84, seed: 4, big: 1.1 }); W.chips(C, [806, 388], 110, 9, { spread: 120, R: 84, seed: 6, big: 1.1 }); for (const q of [[[804, 246], [784, 214], [788, 182], [772, 146]], [[804, 384], [778, 424], [784, 470], [762, 516]]]) { X.line(C, q, 7, '#140b06'); X.line(C, q.map(p => [p[0] + 4, p[1]]), 2, '#ffdca8', 0.6); } for (const [x, y, a] of [[786, 214, -140], [774, 410, 160], [822, 210, -60]]) { const t = a / 57.3; X.line(C, [[x + Math.cos(t) * 20, y + Math.sin(t) * 20], [x + Math.cos(t) * 52, y + Math.sin(t) * 52]], 5, '#fff4d8', 0.85); }
  Y.beam(C, [896, 660], [896, 40], 78, { t: 14, grain: 16 }); Y.beam(C, [330, 66], [990, 62], 58, { t: 14, grain: 16 }); for (const x of [572, 744]) { C.raw(`<circle cx="${x}" cy="54" r="24" fill="#5a6068" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="54" r="7" fill="#1a1c20"/><path d="M${x - 16},46A18,18 0 0 1 ${x},36" stroke="#ffe8c8" stroke-width="3" fill="none"/>`); }
  // her, all her weight on it
  const o = { at: [222, 484], scale: 1.26, hide: ['hand_n'] }, R = O.orac(C, 'oracle', { torso: 26, head: 0 }, o, { n: [452, 420], f: [458, 322] }); C.raw('<ellipse cx="220" cy="606" rx="200" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.draw();
  // the front of her robe, falling straight (the rig's front panel stands up as a tongue here)
  X.body(C, smooth([[268, 470], [300, 446], [334, 444], [356, 500], [374, 566], [386, 650], [240, 650], [250, 560]], true, 0.6), { col: '#2b242e', dark: '#0c090d', lite: '#b8a0b0', w: 5, r: 9, sh: [-6, 4], kl: 0.4 }); for (const q of [[[300, 460], [306, 540], [298, 640]], [[326, 460], [340, 540], [344, 640]], [[276, 480], [276, 560], [266, 640]]]) { X.line(C, q, 6, '#0c090d', 0.7); X.line(C, q.map(e => [e[0] + 5, e[1]]), 2, '#9a8898', 0.4); } U.ropeLine(C, [[226, 462], [280, 492], [352, 506]], 11, { col: '#6a563e', lite: '#a08a68' });
  for (const [Q, t, a] of [[R.F, 'f', -16], [R, 'n', -4]]) { const h = Q.J('hand_n'); A3.gloveHand(C, [h[0] - 4, h[1]], a, 0.46, { sk: '#b8a088', fg: { thumb: { d: -46, b: [10], w: 30 }, index: { d: -9, b: [4, 6] }, middle: { d: -1, b: [3, 5] }, ring: { d: 7, b: [3, 5] }, little: { d: 17, b: [4, 6] } } }).draw(); }
  return C.svg();
};
