'use strict';
// Quench. Chain: the alchemist bends over a bucket of water with the long tongs -> in their jaws a live coal, plunged
// under the water -> the water boils round it and a head of steam goes up: the fire is put out (Remove all Fire and
// Frost from a hero; they heal).
// Anchors: the bucket stands on the floor line; the tongs run from the rig's measured far fist to the middle of the
// bucket's traced water (trace/al__bw_k_bank_the_cold.json); the coal is in the jaws; the steam rises from the water.
// Layers: floor shadow -> bucket -> the alchemist -> tongs -> his fist over the handles -> the coal's glow -> the water
// again over the jaws (clipped to the traced water) -> the churn -> steam.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const C = hy.card('al_quench', { land: [700, 280] });
  P.inkDefs(C);
  const floorY = 598, bid = 'bw_k_bank_the_cold', bs = 0.22, bfoot = [760, floorY], Hb = { at: A.at([470, 1150], bfoot, 0, bs) }, water = A.tracedAt(bid, 'water', Hb), W = A.cen(water);
  P.ground(C, bfoot[0], 120, floorY + 2, 0.5);
  A.pin(C, bid, [470, 1150], bfoot, 0, bs);
  const scale = 0.92, at = [300, floorY - 262 * scale], base = { torso: 16, head: 10, thigh_f: -16, shin_f: 12, thigh_n: 12, shin_n: 6, upperarm_n: 4, forearm_n: -8 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const dip = [W[0] + 6, W[1] + 10], tgt = [dip[0] - 214, dip[1] - 150];
  const bf = A.reach(C, base, 'f', tgt, o, { ua: [-60, 170, 3], fa: [-150, 40, 3] });
  const R = A.hero(C, bf.pose, o), fist = R.fist('f');
  // the tongs: handles in his fist, jaws at the middle of the water
  const id = 'al_quench', H = A.hold(C, id, [150, 150], [752, 800], fist, A.ang(fist, dip), Math.hypot(dip[0] - fist[0], dip[1] - fist[1]), { skip: true });
  P.ground(C, at[0] + 30, 160, 600, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s);
  R.over(['hand_f']);
  // the coal in the jaws, under the water: its glow, then the water again over jaws and coal, churned white where it boils
  const wcl = 'qw' + C.id_(); C.def(`<clipPath id="${wcl}"><path d="${A.DL(water, true)}"/></clipPath>`);
  const coal = CK.blob(C.r, [dip[0] - 2, dip[1] - 6], 17, 9, 0.35, 1);
  C.raw(`<g clip-path="url(#${wcl})"><path d="${A.DL(water, true)}" fill="#3d5971" opacity="0.72"/><path d="${CK.pathD(coal, true)}" fill="#e8742a" stroke="#5a1c08" stroke-width="2"/><ellipse cx="${f(dip[0] - 4)}" cy="${f(dip[1] - 7)}" rx="5" ry="3" fill="#ffe2a0"/></g>`);
  C.glow(dip[0], dip[1] - 4, 74, '#ffb060', 0.7);
  A.burst(C, [dip[0], dip[1] - 6], 44, { n: 6, drops: 3, spread: 2.6, heart: 0.34, sag: 0.6, col: { body: '#7fa6c4', core: '#ffffff', shade: '#27455f', foam: '#e6f0f6' } });
  P.puffs(C, [dip[0] - 4, dip[1] - 30], 330, { w: 92, n: 9, drift: 0.1, op: 0.9 });
  C.glow(dip[0], dip[1] - 10, 60, '#ffb060', 0.5);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `quench reach ${bf.d.toFixed(1)} fist ${fist.map(Math.round)} W ${W.map(Math.round)} s ${H.s.toFixed(3)}\n`);
  return C.svg();
};
