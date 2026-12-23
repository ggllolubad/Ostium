'use strict';
// Mend the Seals (repair 2026-12-23; no needle at his own arm any more: the owner's rule on wounds). Close, at the window of a writing room, first light. Three broken seals of red wax lie before him on their letters -> with a little ladle he runs fresh hot wax into the break of the second, half of it is closed already and no light comes out there -> the first is whole again, from the third the light still stands out of the crack.
// Anchor: the second seal. Layers: room, window -> him -> desk, letters, seals, candle -> far palm on the desk -> ladle, wax -> near fist.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), V3 = require('../parts_ve3'), M = require('../parts_ve4'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_mend_the_seals', { land: [660, 500] }), s = 1.5, T = { k: 1.12, tint: [1.03, 1, 0.96], w: 4.4 }; V3.scriptWindow(C, {});
  const b = [664, 414], fs = [644, 334], R = M.monk(C, { torso: 14, head: 14 }, { at: [262, 640], scale: s, legs: null, lit: { dx: 5, rim: '#fff0cc' } }, { n: { to: fs, grip: Math.atan2(fs[1] - b[1], fs[0] - b[0]) * 57.3, bend: 1, drop: 14, len: 1.22 }, f: { to: [398, 574], open: true, view: 'back', point: 12, bend: 1, spread: 0.12, curls: [0.08, 0.1, 0.14, 0.2], drop: 34 } });
  H.crisp(C, () => R.draw({ near: false, far: false }), T); V3.slantDesk(C, 452); Z.candle(C, [1084, 520], 64, 13, 24);
  for (const [x, y, sd] of [[480, 524, 3], [712, 528, 5], [958, 522, 7]]) Z.foldedLetter(C, [x, y], x < 600 ? 78 : 106, 56, 10, { seed: sd });
  Z.bigSeal(C, [492, 512], 54, 0.6, { seed: 4 }); const s2 = Z.bigSeal(C, [714, 512], 82, 0.6, { seed: 9 }), e = X.sealCrack(C, s2, 82, { t: 0.55, seed: 9, glow: 0.35 }); X.sealCrack(C, Z.bigSeal(C, [960, 508], 76, 0.6, { seed: 14 }), 76, { seed: 6, glow: 0.6 });
  H.crisp(C, () => R.farArm(), T);
  const lip = Z.waxLadle(C, fs, b, 25, { tail: 58 }); { const q = [lip, [lip[0] + 5, lip[1] + 9], [e[0] + (lip[0] - e[0]) * 0.36, lip[1] + (e[1] - lip[1]) * 0.42], [e[0] + 3, e[1] - 20], [e[0], e[1] - 2]], w = [2.6, 1.9, 2.1, 3.2, 6]; PV.halo(C, e, 34, 0.6, '#ff7a50'); C.raw(`<ellipse cx="${e[0]}" cy="${e[1]}" rx="17" ry="7.6" fill="#e83c26" stroke="#7a120c" stroke-width="2.4"/><path d="M${e[0] - 11},${e[1] + 2}q10,5 21,-1" stroke="#ffd8c8" stroke-width="2.2" fill="none"/>`); C.raw(`<path d="${A.ribD(q, w, 30, 0.12, 4)}" fill="#5a0e0a" stroke="#5a0e0a" stroke-width="3.4"/><path d="${A.ribD(q, w, 30, 0.12, 4)}" fill="#e83c26"/>`); Z.L(C, q.slice(1).map(p => [p[0] - 0.8, p[1]]), 1.4, '#ffc4b0', 0.9); }
  H.crisp(C, () => { R.top('n'); }, T);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
