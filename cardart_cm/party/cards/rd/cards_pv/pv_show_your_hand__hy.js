'use strict';
// Show Your Hand (pv-b2, 2026-12-22). A shed got up as a chapel, with one plain window. He puts his boot to the false altar, bow up and spanned across him -> table, cloth and candles go over at the foe behind it -> it throws up its arms, and out of its wide sleeve flies what it was hiding there: a straw poppet stuck with pins.
// Anchor: the poppet in the air. Drawn with him at the left, turned at the end. Layers: shed -> foe -> altar -> him, bow -> candles, poppet.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S2 = require('../parts_hx2'), { hy, f, smooth, INK } = K, S = require('../parts_pvs'), G = S.G, U = require('../parts_du2'), PR = require('../parts_pvr');
module.exports = () => {
  const C = hy.card('pv_show_your_hand', { land: [500, 250] }), lit = '#ffd8a0', L = [560, 120]; PR.plainWindow().falseChapel(C);
  const M = Y.foe(C, [[930, 604], [936, 512], [946, 420], [956, 336], [946, 292]], 0.8, -1, { L, lit, eyes: 'wide', seed: 5, head: -14, rimW: 4 }); M.arm([974, 378], [1046, 320], [1064, 226], 'open', true); M.arm([924, 384], [838, 352], [796, 268], 'open');
  C.raw(`<path d="M914,318Q908,330 890,336L858,340L880,366H956V338Z" fill="#0d0a08"/><path d="M908,318Q904,329 888,334L860,338" fill="none" stroke="#f0cc98" stroke-width="3.6" stroke-linecap="round"/>`);   // the shoulder, over the loose ends of the mantle's rim
  const dz = [-46, -24], S = PR.altarDepth(C, [786, 596], 24, 300, 190, dz); Z.altarTable(C, [786, 596], 24, 300, 190);
  C.raw('<ellipse cx="226" cy="604" rx="90" ry="11" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  { const s = 0.86, o = { at: [250, 340], scale: s, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: -12, head: 8 }, { at: o.at, scale: s, rot: 0 }, { feet: { n: [214, 586] } }), us = [Math.cos(24 / 57.3), Math.sin(24 / 57.3)], h0 = G.man(C, F.pose, o, {}).J('thigh_f'), hip = [h0[0] - 4, h0[1] - 2], kn = [(hip[0] + S[0]) / 2 - 8, (hip[1] + S[1]) / 2 - 40]; o.skip = [1, 4, 5, 6, 7, 8]; G.bowman(C, F.pose, o, { before: () => PR.kickLeg(C, hip, kn, S, us, { w: 0.86 }),  deg: -6, state: 'loaded', cant: 48, span: 1.2, head: 'heavy', vane: '#f0e4c0' }).put(); }
  // what was on the altar
  for (const [x, y, a, gl] of [[596, 270, 58, 110], [456, 548, 58, 90]]) C.g(`translate(${x},${y}) rotate(${a})`, C2 => Z.taperLit(C2, [0, 0], 74, 24, { glow: gl, op: 0.7, pan: false }));
  // the poppet, out of the sleeve
  PV.arcStreak(C, [[790, 232], [772, 196], [752, 160]], 4, 26, { col: '#ffe8c0', op: 0.35 }); PV.halo(C, [716, 130], 130, 0.6, '#ffe0a8'); { const D = S2.strawDoll(C, [660, 62], -128, 158, { seed: 4 }); for (const [x, y, a] of [[-0.05, 0.4, 200], [0.06, 0.46, -20], [0.02, 0.3, -60]]) { const q = D.Q(x, y), t = a / 57.3, e = [q[0] + Math.cos(t) * 40, q[1] + Math.sin(t) * 40]; X.line(C, [q, e], 6, INK); X.line(C, [q, e], 2.8, '#e8ecf0'); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="6" fill="#a8201c" stroke="${INK}" stroke-width="2.6"/>`); } }
  PV.flipCard(C); return C.svg();
};
