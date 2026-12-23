'use strict';
// Drink Deep (hx-c K, 2026-12-22). A low vaulted still-room lit by the hearth under a copper still. She throws her head back and drinks from a great green rummer -> what she drinks is the poison out of the foe behind it: it leaves its hood and breast as green vapour and runs into the glass -> what is left of the foe is ash-grey, its eyes going out, sinking on to the bench.
// Anchor: the glass. Layers: vault, still -> foe -> vapour -> her -> glass (back, drink, her nose behind it, front) -> near fist round the stem.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drink_deep', { land: [560, 260] }), lit = '#ffd8a0'; Z.stillVault(C, { still: [482, 500], L: [540, 440] });
  PV.halo(C, [930, 330], 300, 0.6, '#8c8a5c'); const M = Y.foe(C, [[960, 720], [958, 620], [944, 520], [914, 432], [882, 384]], 1.02, -1, { L: [520, 260], lit: '#e4f4c4', eyes: 'none', head: 10, seed: 5, rimW: 4, alw: 3.6, col0: '#101211' });
  for (const [e, w] of [[M.eyesAt[0], 8], [M.eyesAt[1], 6.6]]) { PV.halo(C, e, 20, 0.35, '#c8d890'); C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${w}" ry="${w * 0.42}" fill="#a8b080" transform="rotate(-18 ${f(e[0])} ${f(e[1])})"/>`); }
  M.arm([948, 446], [1022, 502], [1050, 410], 'open', true); M.arm([890, 450], [812, 560], [866, 536], 'open', false);
  const o = { at: [206, 650], scale: 1.9, hide: ['pin', 'poppet'] }, lip = [300, 232], a = -6, k = 0.92, gn = [534, 158];
  const gas = { body: '#86c028', shade: '#28440a', lite: '#ecffa0', glow: 0.5, seed: 5, tear: 32, thin: 0.42 }; PV.halo(C, [872, 500], 90, 0.5, '#a4e040');
  A3.gasMass(C, [A.ribD([[884, 540], [838, 506], [770, 474], [716, 404], [660, 330], [600, 276], [548, 258]], [4, 24, 34, 28, 34, 32, 30], 60, 0.3, 4), A.ribD([[886, 500], [830, 462], [760, 420], [700, 330], [650, 268], [590, 250]], [2, 14, 18, 20, 18, 16], 60, 0.3, 6), A.ribD([[742, 452], [690, 448], [650, 416], [622, 424]], [10, 13, 8, 2], 30, 0.3, 8)], gas);
  const R = U.fit(C, 'hexweaver', { torso: -8, head: -44 }, o, { n: gn, f: [340, 580] }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  A3.gasMass(C, [A.ribD([[640, 312], [596, 274], [548, 258], [500, 262], [450, 258], [410, 236]], [22, 32, 30, 30, 26, 16], 50, 0.3, 9)], gas);
  Z.rummer(C, lip, a, k, 'back', { level: 24, inside: Q => { for (const [q, w] of [[[Q(150, 90), Q(110, 70), Q(60, 60), Q(20, 52)], 9], [[Q(170, 74), Q(120, 46), Q(80, 48), Q(50, 34)], 6]]) { X.line(C, q, w * 1.9, '#1c4410', 0.5, 'filter="url(#soft)"'); X.line(C, q, w, '#e4ff90', 0.7, 'filter="url(#soft)"'); } } }); Z.rummer(C, lip, a, k, 'front'); R.top(['hand_n']);
  for (const [p, L, w] of [[[303, 236], 44, 7], [[296, 238], 26, 4.6]]) A.runTo(C, [p, [p[0] + 3, p[1] + L * 0.5], [p[0] - 2, p[1] + L]], w, w * 0.5, { col: '#8cc42c', rim: '#1c3008', lite: '#ecffa0', bead: 1.6, lw: 2.2, seed: L });
  return C.svg();
};
