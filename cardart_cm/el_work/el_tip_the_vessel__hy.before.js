'use strict';
// Sluice. Waist up, both hands on the vessel. Chain: the brass vessel the elementalist has been filling stands tipped
// against his shoulder, his fist turning its tap -> the sluice opens and its stored inks pour out of the spout in one gush,
// two courses twisted together (water and lightning) -> the gush lands on the foe -> where the two inks meet on it they
// go off together, crackling over the soaked foe (Conjoin 2: Electrocute).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_tip_the_vessel', C = hy.card(id, { land: [740, 330], course: 'lightning' });
  P.inkDefs(C);
  const sc = 1.6, o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = { torso: 14, head: -8, upperarm_f: -110, forearm_f: 20, hand_f: 0, upperarm_n: -50, forearm_n: 70, hand_n: 20, thigh_n: -20, shin_n: 22, thigh_f: 18 };
  const R = EL.hero(C, pose, [110, 660], sc, o), g = R.grip(), pm = R.palm();
  // the vessel, tipped forward: its tap's T-handle in his raised fist, its body against his near palm
  const tI = [560, 40], M = K.meta(id), va = -38, vs = 0.32, V = q => P.pinAt(tI, g, va, vs, q);
  const F = hy.foe(C, 'recoil', { at: [925, 608], h: 470 });
  // the gush: out of the spout, the two inks twisted round each other, onto the foe's breast
  const sp = V([880, 990]), hit = [F.chest[0] + 20, F.chest[1] + 20], arc = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; arc.push([sp[0] + (hit[0] - sp[0]) * t, sp[1] + (hit[1] - sp[1]) * t * t - Math.sin(Math.PI * t) * 60]); }
  R.put();
  EL.pin(C, id, tI, g, va, vs, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  EL.liquid(C, arc, 40, 16, { body: '#2a62a4', core: '#cfe4f4', shade: '#0e1e34', drops: 3 });
  P.dry(C, arc.map((q, i) => [q[0], q[1] + Math.sin(i * 1.6) * 8]), 10, EL.INKC.lightning.body, { dry: 0.7, op: 0.95, bristles: 4 });
  // where they meet on the foe: the soaked breast crackling, forks skating out over it
  EL.inkBlot(C, hit, 26, 'water', { runs: 2 });
  EL.glow(C, hit, 110, 'lightning', 0.9);
  for (let k = 0; k < 6; k++) { const an = C.r() * 6.28, Lb = 40 + C.r() * 50; C.raw(FX.bolt(C.r, [[hit[0], hit[1]], [hit[0] + Math.cos(an) * Lb * 0.5 + 8, hit[1] + Math.sin(an) * Lb * 0.5], [hit[0] + Math.cos(an) * Lb, hit[1] + Math.sin(an) * Lb]], 3.5, FX.COL.lightning)); }
  return C.svg();
};
