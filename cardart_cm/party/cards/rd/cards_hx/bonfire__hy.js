'use strict';
// Bonfire (repair 2026-12-21). A hilltop on midsummer night, other fires on other hills. Close at the right, black against the blaze, the hedge-witch hurls an armful of
// straw dolls on a man-high fire of logs -> the heat rolls out over three foes: each catches where the fire reaches it (hem, shoulder, sleeve) and reels its own way.
// Anchor: the fire. Layers: sky, hills -> far foe -> fire -> near foes, their flames -> dolls in the air -> her.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bonfire', { land: [560, 330] }), L = [600, 380], lit = '#ff9c44'; X.hilltop(C); const fp = [610, 528];
  const base = { L, lit, glow: 0.26 };
  const F2 = Object.assign({ spine: [[392, 540], [388, 460], [372, 392], [350, 336], [322, 284]], k: 0.8, face: 1, head: -26, eyes: 'wide', seed: 5, near: { el: [300, 320], wr: [250, 226], hand: 'open' } }, base); PV.halo(C, [340, 330], 240, 0.4, '#ff8a30'); const M2 = PV.cloak(C, F2);
  X.logFire(C, fp, 126, 380, { seed: 7, lean: -40 }); const ar = [[372, 340], [452, 318], [432, 204]]; PV.sleeve(C, ...ar, 0.82, { col: M2.col, rim: M2.rim, op: 0.9, hand: 'open', lw: 3 }); A.blazeAlong(C, [[378, 318], [414, 306], [452, 306], [448, 262]], 84, 30, { n: 16, seed: 4, lean: -24, stops: X.FIRE });
  // the near ones: one running from it, its shoulder and back alight, one thrown down backward with its hem burning
  const F1 = Object.assign({ spine: [[246, 660], [226, 550], [196, 450], [176, 382], [138, 322]], k: 0.96, face: -1, head: 10, eyes: 'wide', seed: 8, wind: 0.3, near: { el: [66, 420], wr: [22, 300], hand: 'open' } }, base); PV.cloak(C, F1); A.blazeAlong(C, [[206, 376], [232, 424], [262, 486], [282, 556]], 116, 40, { n: 22, seed: 8, lean: -26, stops: X.FIRE });
  const F3 = Object.assign({ spine: [[590, 600], [512, 598], [440, 580], [386, 544], [350, 494]], k: 0.84, face: 1, head: -8, eyes: 'wide', seed: 11, hem: false }, base), M3 = PV.cloak(C, F3); PV.sleeve(C, [396, 528], [462, 512], [480, 428], 0.84, { col: M3.col, rim: M3.rim, op: 0.9, hand: 'open', lw: 3 }); A.blazeAlong(C, [[500, 612], [546, 600], [590, 594], [624, 606]], 88, 36, { n: 16, seed: 9, lean: -18, stops: X.FIRE });
  // the dolls in the air, on their way in
  for (const [x, y, a, h, s, b] of [[566, 190, -150, 76, 4, 1], [600, 82, 70, 82, 6, 1], [668, 196, -40, 96, 8, 0], [690, 60, 150, 92, 12, 0], [652, 316, 120, 88, 15, 0]]) { const p = X.strawDoll(C, [x, y], a, h, { seed: s, lite: '#fff0b0' }).Q(0, 0.5); if (b) A.blazeAlong(C, [[p[0] - 22, p[1] + 6], p, [p[0] + 22, p[1] + 2]], 52, 20, { n: 9, seed: s, lean: 10, stops: X.FIRE }); }
  const o = { at: [1034, 474], scale: 1.38, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: -8 }, o, { n: [742, 268], f: [712, 186], feet: { n: [910, 640], f: [1110, 640] } }); X.backlit(C, R, { k: 0.46 });
  return C.svg();
};
