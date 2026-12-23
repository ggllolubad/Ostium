'use strict';
// Salute (repair 2026-12-22). Before the killing the duelist makes the salle's oath: he bows deep from the waist and sweeps his plumed hat off and low, holding it by the end of its brim, fingers under, thumb over, crown up, the plume trailing; his other arm is behind his back.
// Anchor: his hand on the brim. Layers: fingers -> hat -> him -> thumb and heel of the hand.
const K = require('../r2kit'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_oath_of_the_salle', { land: [700, 380] }); F7.salleHall(C);
  const o = { at: [372, 420], scale: 1.12, hide: ['rapier', 'dagger', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }; U.feetShadow(C, [82, 572], 604, 1.1);
  const R = U.fit(C, 'duelist', { torso: 62, head: 20, cape: -20 }, o, { n: [734, 384], feet: { n: [582, 640], f: [72, 610] } }), w = R.J('hand_n'), e = R.J('forearm_n'), a = Math.atan2(w[1] - e[1], w[0] - e[0]) / U.D2, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], p = [w[0] + u[0] * 50, w[1] + u[1] * 50 - 4];
  F7.brimGlove(C, p, a, 1, 'under'); F7.plumedHat(C, [p[0] + 118, p[1] + 4], 126, -2); F7.brimGlove(C, p, a, 1, 'under-front');
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' }); F7.brimGlove(C, p, a, 1, 'over'); return C.svg();
};
