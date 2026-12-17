'use strict';
// Briar Mail. Chain: the mail shirt hangs on its peg -> briar canes have been woven in and out through its rings, round the
// collar, down the chest and along the hem, their thorns standing out through the mail (Thorns) -> a bead of blood on a
// thorn at the collar, where it was last put on.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_briar_mail', { land: [560, 220] });
  const id = 'bw_briar_mail', at = [560, 340], h = 500, Fr = q => P.objFr(id, at, h, 0, q), col = Fr([0.5, 0.05]);
  K.obj(C, id, { at, h });
  P.peg(C, [col[0], col[1] - 4], 1.3);
  // canes woven through the rings: drawn in short runs with gaps where they pass under the mail
  const runs = [[[0.3, 0.12], [0.4, 0.2], [0.5, 0.16]], [[0.58, 0.2], [0.68, 0.14], [0.72, 0.24]], [[0.35, 0.36], [0.45, 0.46]], [[0.55, 0.52], [0.65, 0.62], [0.6, 0.72]], [[0.3, 0.6], [0.36, 0.72], [0.3, 0.84]], [[0.42, 0.9], [0.55, 0.88], [0.68, 0.92]]];
  for (const r of runs) P.bramble(C, r.map(Fr), 7, { leaves: 0.3, berries: 0.05, thorn: 1.1 });
  P.blood(C, Fr([0.42, 0.18]), 5, { runs: 1, run: 18, fleck: 1 });
  return C.svg();
};
