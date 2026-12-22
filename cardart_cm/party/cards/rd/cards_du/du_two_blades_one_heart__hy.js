'use strict';
// Two Blades (batch du-b2, 2026-12-22). A chapel at night, he keeps his vigil. Very close: rapier and dagger brought up and crossed before his face, the long over the short, not evenly -> taper light runs down one, moonlight down the other -> his eyes between them.
// Anchor: the two blades. Layers: chapel -> him -> far blade, near blade -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_two_blades_one_heart', { land: [600, 330] }); T.vigil(C);
  const o = { at: [470, 900], scale: 2.35, hide: ['rapier', 'dagger'] }, n = [716, 566], fr = [392, 590], R = U.fit(C, 'duelist', { torso: 2, head: 0, cape: 6 }, o, { n, f: fr }); K.lit(C, () => R.draw(), { dx: 8, dy: 5, rim: '#ffd8a0' });
  T.widePair(C, fr, -40, 500, 17, { run: 0.62, lit: '#d8e4ff' }); R.top(['hand_f']);
  T.widePair(C, n, -147, 640, 20, { run: 0.44 }); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
