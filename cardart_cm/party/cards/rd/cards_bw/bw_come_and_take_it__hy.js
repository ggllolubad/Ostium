'use strict';
// Bristle. Chain: the breastplate stands on its stand, and iron spikes have been driven out through it all over -> a foe
// grabbed for it and the spikes went through its hand -> it snatches the hand back, bleeding, still glaring (Taunt).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_come_and_take_it', { land: [520, 260] });
  const id = 'bw_come_and_take_it', at = [470, 340], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 220);
  K.obj(C, id, { at, h });
  // spikes driven out through the plate, standing straight out from its outline all round (shoulders and sides), each
  // with the rivet that holds it
  const plate = { keep: (x, y) => y < 0.72 };
  P.spikesOn(C, id, at, h, 0, 'left', 0.12, 0.7, { k: 3, L: 44, o: plate }); P.spikesOn(C, id, at, h, 0, 'right', 0.12, 0.7, { k: 3, L: 44, o: plate }); P.spikesOn(C, id, at, h, 0, 'top', 0.15, 0.85, { k: 4, L: 40 });
  const F = hy.foe(C, 'cower', { at: [880, 610], h: 480 });
  P.blood(C, F.hand, 9, { runs: 1, run: 30, fleck: 3 }); for (const k of [1, 2]) P.bloodDrop(C, [F.hand[0] + 2, F.hand[1] + 40 + k * 40], 6 - k);
  return C.svg();
};
