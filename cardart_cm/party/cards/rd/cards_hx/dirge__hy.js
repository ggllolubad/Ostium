'use strict';
// Dirge (urgent batch 2026-12-22). A yew-lined funeral lane at dusk. Up on the steps where a cross once stood she plays a small organ, one hand on its keys, the other on its bellows -> the sound rolls out low
// to both sides -> the nearest foe on the right has gone down on its knees and one hand, the one on the left bows with its hands over its hood, the last sinks against a grave.
// Anchor: the organ on the plinth. Layers: sky, yews, plinth -> sound -> far foe -> her, organ, her hands -> near foes.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), PR = require('../parts_pvr'), HR = require('../parts_hxr'), X2 = PR.patched('./parts_x1', [[", [884, 424, 42, 58, 6, 0]", '']]), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('dirge', { land: [600, 260] }), L = [600, 250], lit = '#ffd0b4'; X2.funeralLane(C);
  const S = (M, sh, el, wr, k, ex) => PV.sleeve(C, sh, el, wr, k, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3 }, ex)), oc = [712, 352], base = { L, lit, glow: 0.14 };
  for (let i = 0; i < 4; i++) { O.ring(C, [oc[0], oc[1] - 60], 190 + i * 50, -14, 40, 1 - i * 0.14); O.ring(C, [oc[0], oc[1] - 60], 210 + i * 50, 142, 194, 1 - i * 0.14); }
  const M3 = PV.cloak(C, { ...base, spine: [[304, 446], [308, 406], [316, 364], [328, 332], [338, 312]], k: 0.4, face: 1, head: 14, eyes: 'open', seed: 8, rimW: 2.4 }); S(M3, [332, 332], [360, 350], [370, 380], 0.42, { hand: 'open', drop: 4, lw: 2.2 });
  C.raw('<ellipse cx="312" cy="448" rx="62" ry="9" fill="#0c0608" opacity="0.6" filter="url(#soft)"/>'); { const r = PV.rng11(12); for (let i = 0; i < 46; i++) { const x = 250 + r() * 124, h = 8 + r() * 15, y = 452 + r() * 7; X.line(C, [[x, y], [x + 1 + (r() - 0.5) * 4, y - h * 0.6], [x + (r() - 0.5) * 12, y - h]], 1.6 + r() * 1.4, r() < 0.5 ? '#2c1c1a' : '#8c6450', 0.9); } }
  // the organ hangs before her on a strap over her shoulder: near hand on the keys; the far arm goes round behind the pipes to the bellows and pumps it by its handle
  const ok = 0.72, oa = -3, t0 = oa * U.D2, OQ = (x, y) => [oc[0] + (x * Math.cos(t0) - y * Math.sin(t0)) * ok, oc[1] + (x * Math.sin(t0) + y * Math.cos(t0)) * ok], hd = OQ(128, -44);
  HR.deepSteps(C, 588, 152, 500, 46, 40); C.raw('<g transform="translate(0,-34)">');
  const o = { at: [576, 338], scale: 0.86, hide: ['pin', 'poppet', 'hand_f', 'hand_n'] }, bw = OQ(112, -34), be = OQ(140, -28), kn = OQ(-94, -22), R = U.fit(C, 'hexweaver', { torso: 13, head: -8 }, o, { n: kn, f: bw, feet: { n: [548, 480], f: [634, 478] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd8c0', solid: 1 }); const sh = R.J('upperarm_n'), fs = R.J('upperarm_f');
  U.LOG('sh ' + sh.map(Math.round) + ' far ' + fs.map(Math.round) + ' el ' + R.J('forearm_f').map(Math.round) + ' h ' + R.J('hand_f').map(Math.round) + ' hd ' + hd.map(Math.round));
  PR.strapOver(C, [OQ(-82, 8), [sh[0] + 34, sh[1] + 70], [sh[0] + 14, sh[1] - 2], [sh[0] - 14, sh[1] - 30]], 9);
  const P = X.portative(C, oc, ok, { a: oa }); PV.fbar(C, [OQ(104, -26), OQ(152, -50)], 11, { pal: { base: '#6a4228', dark: '#1a0d07', lite: '#a87850', edge: '#ffdcb0' }, t: 5, grain: 3 }); void P;

  HR.gripBack(C, bw, be, 62, 0.46); HR.fingersOver(C, be, 62, 0.46); HR.wraps(C, bw, U.ang(R.J('forearm_f'), R.J('hand_f')), 13, { n: 3 }); R.top(['forearm_n']); { const h = R.J('hand_n'), a = U.ang(R.J('forearm_n'), h); require('../parts_hxu').palm6(C, h, 24, 0.86, { open: 0.5 }); HR.wraps(C, h, a, 13); } C.raw('</g>');
  const M1 = PV.cloak(C, { ...base, spine: [[116, 640], [104, 540], [98, 440], [112, 360], [146, 306]], k: 0.98, face: 1, head: 20, eyes: 'open', seed: 11 }); S(M1, [126, 372], [208, 440], [192, 318], 0.94, { hand: 'open', drop: 0, flip: true });
  const M2 = PV.cloak(C, { ...base, spine: [[1100, 740], [1098, 610], [1086, 500], [1054, 436], [1012, 394]], k: 0.98, face: -1, head: 10, eyes: 'wide', seed: 5 }); S(M2, [1040, 446], [950, 508], [944, 404], 0.94, { hand: 'open', drop: 0 });
  return C.svg();
};
