'use strict';
// Elixir of Life (B+ pass 2026-12-22). The floor of a chapel at night. The duelist lies on his back, dying. He kneels at the duelist's head and holds a glass ampoule high -> one gold drop has left its neck and
// hangs in the air over the parted lips -> its light already lies gold on the grey face. Layers: chapel -> duelist -> him -> ampoule -> fist -> drop.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_elixir_of_life', { land: [560, 420] }), c = A3.chapelNight(C);
  const od = { at: [860, 520], scale: 1.12, rot: -91, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 2, head: -6, cape: 0 }, od, { n: [700, 578], f: [742, 462], feet: { n: [1180, 560], f: [1030, 566] }, knee: { f: -1 } }); PV.log('al_elixir', `D head ${D.bbox('head').map(Math.round)}`);
  A2.shadow(C, 830, 588, 380, 20, 0.6); K.lit(C, () => D.draw(), { dx: -6, dy: -4, rim: '#c8d8e8' });
  const h = D.bbox('head'), lip = [h[0] + 60, h[1] + 20], o = { at: [262, 440], scale: 1.12, hide: ['flask', 'apron'] }, F = [lip[0] - 14, 146], R = A.fig(C, { torso: 10, head: 18, thigh_n: 0, shin_n: 88, thigh_f: -84, shin_f: 84 }, o, { f: F, n: [350, 400] }); PV.log('al_elixir', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} lip ${lip}`); A2.shadow(C, 280, 590, 230, 18); K.lit(C, () => R.draw(), { dx: 8, dy: 2, rim: '#ffd884' });
  A3.ampoule(C, [lip[0], F[1] + 172], -4, 1); R.top(['hand_f']); A3.goldDrop(C, [lip[0] + 2, F[1] + 226], 13);
  PV.halo(C, [lip[0] + 6, lip[1] - 14], 86, 0.34, '#ffb838'); PV.halo(C, [lip[0] - 6, lip[1] + 14], 46, 0.22, '#ffd070'); PV.halo(C, [650, 500], 88, 0.3, '#ffc848');
  return C.svg();
};
