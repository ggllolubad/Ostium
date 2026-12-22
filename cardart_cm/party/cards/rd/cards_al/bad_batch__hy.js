'use strict';
// Bad Batch (repair 2026-12-21). A cellar lined with demijohns. The Alchemist's own big stoneware jar bursts between his hands: shoulder and side blown out, the green muck
// inside leaping up over his arms and beard -> he jerks his face away too late. Anchor: the jar between his fists.
// Layers: cellar -> him -> muck behind the jar -> jar, broken -> pieces flying -> muck in front, on his arms and beard -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bad_batch', { land: [620, 300] }), b = { body: '#5e6c26', lite: '#ccd48a', deep: '#1c2008' }, J = [650, 584], c = [640, 366]; O.demijohns(C, { L: [650, 250] });
  const o = { at: [352, 566], scale: 1.6, hide: ['flask', 'apron', 'hose'] }, R = U.fit(C, 'alchemist', { torso: -6, head: -26 }, o, { n: [506, 470], f: [560, 322] }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: '#e8e4a0' });
  PV.halo(C, [650, 250], 260, 0.5, '#d8e470');
  O.stoneJar(C, J, 1.2, () => O.muckBurst(C, [672, 262], b, [[[-110, 0], [-330, -124], 15, 3], [[-120, 20], [-196, -70], 12, 5], [[40, -60], [122, -110], 10, 7], [[130, 0], [240, 10], 11, 9], [[-6, -60], [-20, -150], 9, 4], [[-100, 60], [-200, 74], 10, 6]])); O.jarShards(C, [[846, 188, 28, 60, 0], [956, 316, 70, 42, 1], [664, 74, -30, 46, 2], [980, 150, -20, 34, 0], [872, 470, 110, 42, 2]]);
  O.muckFront(C, J, b); const mo = R.mouth(), w = R.J('hand_n'), e = R.J('forearm_n'), wf = R.J('hand_f'), ef = R.J('forearm_f'); O.muckOn(C, [[mo[0] - 4, mo[1] + 10, 34, 30], [mo[0] - 34, mo[1] + 34, 26, 26], [mo[0] + 14, mo[1] - 22, 15, 12]], b, 3); O.muckOn(C, [[U.L2(ef, wf, 0.5)[0], U.L2(ef, wf, 0.5)[1] - 6, 34, 20], [U.L2(ef, wf, 0.86)[0], U.L2(ef, wf, 0.86)[1], 24, 18]], b, 5);
  R.top(['forearm_n', 'hand_n', 'hand_f']); O.muckOn(C, [[U.L2(e, w, 0.42)[0], U.L2(e, w, 0.42)[1] - 10, 36, 20], [U.L2(e, w, 0.84)[0], U.L2(e, w, 0.84)[1] - 8, 28, 17], [wf[0] + 2, wf[1] - 4, 22, 15]], b, 7);
  return C.svg();
};
