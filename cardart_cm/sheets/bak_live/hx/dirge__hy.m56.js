'use strict';
// Dirge (urgent batch 2026-12-22). A yew-lined funeral lane at dusk. Up on the steps where a cross once stood she plays a small organ, one hand on its keys, the other on its bellows -> the sound rolls out low
// to both sides -> the nearest foe on the right has gone down on its knees and one hand, the one on the left bows with its hands over its hood, the last sinks against a grave.
// Anchor: the organ on the plinth. Layers: sky, yews, plinth -> sound -> far foe -> her, organ, her hands -> near foes.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('dirge', { land: [600, 260] }), L = [600, 250], lit = '#ffd0b4'; X.funeralLane(C);
  const S = (M, sh, el, wr, k, ex) => PV.sleeve(C, sh, el, wr, k, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3 }, ex)), oc = [724, 370], base = { L, lit, glow: 0.14 };
  for (let i = 0; i < 4; i++) { O.ring(C, [oc[0], oc[1] - 60], 190 + i * 50, -14, 40, 1 - i * 0.14); O.ring(C, [oc[0], oc[1] - 60], 210 + i * 50, 142, 194, 1 - i * 0.14); }
  const M3 = PV.cloak(C, { ...base, spine: [[304, 446], [308, 406], [316, 364], [328, 332], [338, 312]], k: 0.4, face: 1, head: 14, eyes: 'open', seed: 8, rimW: 2.4 }); S(M3, [332, 332], [360, 350], [370, 380], 0.42, { hand: 'open', drop: 4, lw: 2.2 });
  const o = { at: [576, 338], scale: 0.86, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 6, head: -6 }, o, { n: [678, 394], f: [808, 354], feet: { n: [548, 480], f: [634, 478] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd8c0' }); const P = X.portative(C, oc, 0.86, { a: -3 }); U.LOG('keys ' + P.keys.map(Math.round) + ' bell ' + P.bell.map(Math.round)); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  const M1 = PV.cloak(C, { ...base, spine: [[116, 640], [104, 540], [98, 440], [112, 360], [146, 306]], k: 0.98, face: 1, head: 20, eyes: 'open', seed: 11 }); S(M1, [126, 372], [208, 440], [192, 318], 0.94, { hand: 'open', drop: 0, flip: true });
  const M2 = PV.cloak(C, { ...base, spine: [[1088, 616], [1092, 566], [1084, 496], [1054, 436], [1012, 394]], k: 0.98, face: -1, head: 10, eyes: 'wide', seed: 5 }); S(M2, [1034, 434], [956, 506], [934, 594], 0.96, { hand: 'open', drop: 0 });
  return C.svg();
};
