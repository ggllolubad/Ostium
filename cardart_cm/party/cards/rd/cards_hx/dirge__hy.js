'use strict';
// Dirge (urgent batch 2026-12-22). A yew-lined funeral lane at dusk. Up on the steps where a cross once stood she plays a small organ, one hand on its keys, the other on its bellows -> the sound rolls out low
// to both sides -> the nearest foe on the right has gone down on its knees and one hand, the one on the left bows with its hands over its hood, the last sinks against a grave.
// Anchor: the organ on the plinth. Layers: sky, yews, plinth -> sound -> far foe -> her, organ, her hands -> near foes.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('dirge', { land: [600, 260] }), L = [600, 250], lit = '#ffd0b4'; X.funeralLane(C);
  const S = (M, sh, el, wr, k, ex) => PV.sleeve(C, sh, el, wr, k, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3 }, ex)), oc = [668, 338], base = { L, lit, glow: 0.14 };
  for (let i = 0; i < 4; i++) { O.ring(C, [oc[0], oc[1] - 60], 150 + i * 62, 8, 62, 0.95 - i * 0.18); O.ring(C, [oc[0], oc[1] - 60], 150 + i * 62, 118, 172, 0.95 - i * 0.18); }
  const M3 = PV.cloak(C, { ...base, spine: [[392, 520], [384, 480], [380, 430], [398, 386], [428, 360]], k: 0.56, face: 1, head: 30, eyes: 'open', seed: 8 }); S(M3, [404, 388], [446, 420], [466, 470], 0.56, { hand: 'open', drop: 6 });
  const o = { at: [548, 338], scale: 0.86, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: 12 }, o, { n: [622, 362], f: [780, 320], feet: { n: [520, 480], f: [606, 478] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd8c0' }); const P = X.portative(C, oc, 0.86, { a: -3 }); U.LOG('keys ' + P.keys.map(Math.round) + ' bell ' + P.bell.map(Math.round)); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  const M1 = PV.cloak(C, { ...base, spine: [[196, 640], [178, 540], [176, 440], [206, 356], [270, 312]], k: 0.98, face: 1, head: 24, eyes: 'shut', seed: 11 }); S(M1, [206, 372], [270, 470], [318, 340], 0.94, { hand: 'open', drop: 0 });
  const M2 = PV.cloak(C, { ...base, spine: [[1010, 606], [1012, 556], [996, 490], [946, 430], [876, 404]], k: 0.98, face: -1, head: 20, eyes: 'wide', seed: 5 }); S(M2, [930, 440], [868, 530], [838, 586], 0.96, { hand: 'open', drop: 0 });
  return C.svg();
};
