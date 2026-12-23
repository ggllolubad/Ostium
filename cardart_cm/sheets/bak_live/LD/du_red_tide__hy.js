'use strict';
// Red Tide (helper G, 2026-12-22). A strand at sunset. The tide has turned and comes in red -> three armed foes wade at him through it, up to the knee and deeper -> he waits for them on the last dry rock.
// Anchor: the red water round the foes' legs. Layers: sky, sea -> far roller -> foes far to near, each with its swash -> rock, him -> near roller.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_red_tide', { land: [480, 430] }), L = [330, 210], lit = '#ffbe84'; T.redStrand(C);
  T.redWave(C, [[-20, 300], [200, 292], [420, 298], [640, 306], [760, 318]], 26, { seed: 6 });
  const F = (s, k, o) => Y.foe(C, s, k, 1, Object.assign({ L, lit, eyes: 'wide', glow: 0.16, rimW: 3.6, shadow: false }, o));
  const wade = (y, fn) => T.inside(C, `M-20,-20H1140V${y + 3}H-20Z`, fn);
  wade(396, () => { const M = F([[628, 500], [634, 420], [644, 340], [656, 286], [666, 252]], 0.52, { seed: 7, head: 4 }); M.sword([624, 294], [578, 270], [578, 216], -104, 88, 7); M.arm([670, 296], [708, 316], [740, 292], 'open', true); }); T.swash(C, 634, 396, 54, { seed: 5, deep: 66 });
  wade(436, () => { const M = F([[112, 560], [120, 450], [134, 350], [152, 284], [166, 240]], 0.68, { seed: 3, head: 4 }); M.axe([112, 296], [54, 262], [60, 190], -84, 74, 56, -1, 74); M.arm([170, 300], [196, 356], [240, 346], 'open', true); }); T.swash(C, 126, 436, 72, { seed: 3, deep: 80 });
  wade(500, () => { const M = F([[352, 640], [362, 520], [380, 400], [404, 316], [422, 262]], 0.86, { seed: 5, head: 5 }); M.cleaver([354, 336], [288, 296], [292, 214], -80, 1, 1); M.arm([430, 338], [474, 396], [518, 366], 'open', true); }); T.swash(C, 368, 500, 96, { seed: 8, deep: 120 });
  T.seaRock(C, 760, 1010, 508, 640);
  U.feetShadow(C, [826, 958], 506, 0.7);
  const o = { at: [890, 292], scale: 0.74, mirror: true, hide: ['rapier', 'dagger'] }, g = [792, 206], a = -152, R = U.fit(C, 'duelist', { torso: 4, head: 2, cape: 46, sash: 40 }, o, { n: g, f: [974, 246], feet: { n: [826, 484], f: [958, 482] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: '#ffc890' }); T.nearRim(C, R);
  U.rapier(C, g, a, 196, { k: 1.4 }); R.top(['hand_n']);
  T.redWave(C, [[-20, 566], [160, 552], [340, 566], [540, 580], [700, 570], [860, 590], [1140, 584]], 34, { seed: 9 });
  return C.svg();
};
