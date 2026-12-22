'use strict';
// Pelican, al_red_work (B+ pass 2026-12-22). A vaulted brick furnace room. A tall glass pelican stands over a round brick hearth: its red liquor boils up to the head, and drops run back down inside the two bent arms
// into the belly -> crouching beside it he sets one more live coal under it with long tongs, its red light thrown through the glass on his face. Layers: vault -> him -> hearth, coals -> pelican -> tongs -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_red_work', { land: [450, 380] }); A3.retortVault(C); const P = [418, 584], h = 132, T = [P[0], P[1] - h];
  PV.halo(C, [P[0], 330], 460, 0.6, '#ff6a3c');
  const o = { at: [872, 452], scale: 1.02, mirror: true, hide: ['flask', 'apron'] }, a = [706, 340], b = [T[0] + 98, T[1] - 6], R = A.fig(C, { torso: 16, head: 6, thigh_n: 12, shin_n: 82, thigh_f: -86, shin_f: 88 }, o, { n: [a[0] + 20, a[1] - 2], f: [a[0] - 44, a[1] + 12] }); PV.log('al_red', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} ft ${R.J('foot_n').map(Math.round)} ${R.J('foot_f').map(Math.round)}`); A2.shadow(C, 850, 596, 210, 15); K.lit(C, () => R.draw(), { dx: -8, dy: 3, rim: '#ff9468' });
  A3.brickHearth(C, P, 136, h); A3.pelican(C, [T[0], T[1] - 18], 1.02);
  A3.bigTongs(C, a, b, {}); R.top(['hand_f', 'hand_n']);
  return C.svg();
};
