'use strict';
// Proxy (take_their_wounds; hx-c K, 2026-12-22). A field dressing tent at evening. The wounded alchemist lies on a litter, head bandaged, under a blanket. In front of him stands his double: a straw man in his own coat, flask belt and cap -> the archer in the tent's mouth has shot it three times and thrown an axe into it, and straw flies -> she leans out behind it, one finger to her lips: do not tell.
// Anchor: the straw man. Layers: tent, archer outside -> litter, him, blanket -> her -> straw man -> axe, arrows -> her finger.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), W5 = require('../parts_bw5'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('take_their_wounds', { land: [500, 280] }), lit = '#ffe8b8';
  Z.dressTent(C, { door: [10, 246, 90], out: () => { const M = Y.foe(C, [[104, 560], [106, 480], [108, 404], [114, 346], [122, 312]], 0.6, 1, { L: [240, 420], lit: '#ffd09c', eyes: 'open', head: 0, seed: 5, rimW: 3.2, alw: 3 }); M.arm([100, 352], [60, 392], [96, 372], 'fist', false); M.arm([126, 350], [160, 374], [194, 344], null); Z.selfBow(C, [196, 342], 4, 96, -1); M.grip([196, 342], 94); } });
  // him, half sitting on the litter, further back, propped on a bolster: drawn facing right, then turned; the rig's stiff apron is cut off at the waist, where the blanket begins
  Z.litter5(C, 742, 1112, 506, 572, 'back', { d: 34 }); const turn = fn => { C.raw('<g transform="translate(1240,0) scale(-1,1)">'); fn(); C.raw('</g>'); };
  const ao = { at: [330, 474], scale: 0.8, rot: -38, hide: ['flask', 'still', 'hose', 'pipe'] }, D = U.fit(C, 'alchemist', { torso: 0, head: 16 }, ao, { n: [352, 436], f: [368, 420], feet: { n: [474, 480], f: [470, 470] } }), hp = [334, 462], u = [-0.616, -0.788], v = [0.788, -0.616], q = (a, b) => [hp[0] + u[0] * a + v[0] * b, hp[1] + u[1] * a + v[1] * b];
  turn(() => { X.body(C, smooth([[118, 503], [122, 430], [134, 372], [162, 336], [196, 340], [240, 390], [300, 470], [318, 504]], true, 0.6), { col: '#a8905c', dark: '#3a2814', lite: '#fff0c4', w: 5, r: 14, inside: () => { for (let i = 0; i < 11; i++) X.line(C, [[124 + i * 18, 336], [120 + i * 18, 420], [128 + i * 18, 510]], i % 2 ? 6 : 2.6, '#5c6c78', 0.5); } });
    Z.clipTo(C, 'M' + [q(0, -400), q(0, 84), q(120, 110), q(600, 200), q(600, -400)].map(z => z.map(f)).join('L') + 'Z', () => K.lit(C, () => D.draw(), { dx: -4, dy: 6, rim: lit })); });
  Z.litter5(C, 742, 1112, 506, 572, 'front'); turn(() => D.top(['upperarm_n']));
  Z.blanket5(C, [[724, 494], [730, 456], [752, 442], [786, 456], [826, 452], [862, 428], [900, 434], [944, 452], [966, 486]], 534); turn(() => D.top(['forearm_n', 'hand_n'])); Z.headLinen(C, [[992, 256], [998, 234], [1020, 222], [1050, 225], [1070, 246], [1070, 276], [1060, 296], [1042, 294], [1034, 268], [1012, 262]], 12, [1050, 262, 15]);
  const o = { at: [604, 394], scale: 1.0, mirror: true, hide: ['pin', 'poppet'] }, gn = [518, 252], gf = [458, 262]; Z.shade(C, 610, 588, 110, 12, 0.6); const R = U.fit(C, 'hexweaver', { torso: 6, head: -2, skirt: 16 }, o, { n: gn, f: gf, feet: { n: [660, 572], f: [556, 572] } }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: lit });
  const S = Z.strawMan(C, { at: [366, 372], scale: 1.0, mirror: true }, { arms: [[[410, 180], [452, 262], [440, 340]], [[308, 186], [262, 252], [250, 326]]] });
  for (const [p, a, L, sd] of [[[334, 226], 176, 140, 3], [[350, 276], 183, 150, 5], [[322, 432], 171, 136, 7]]) { Z.burstStraw(C, p, 190, 9, 34, sd); W5.shotArrow(C, p, a, L, { w: 6.4 }); }
  Z.burstStraw(C, [300, 182], -120, 10, 36, 9); W.battleAxe(C, [196, 66], [286, 160], { sd: 1, W: 50 }); R.top(['hand_f']); Z.hushFinger(C, [505, 243], [491, 211], 5.2);
  return C.svg();
};
