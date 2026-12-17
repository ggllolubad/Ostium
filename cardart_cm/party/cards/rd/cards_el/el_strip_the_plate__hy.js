'use strict';
// Strip the Plate. Leaning well back on bent knees, both hands low on the plate, hauling.
// Chain: a stroke of fire ink has been brushed across the foe's breastplate and the iron glows under it -> frost ink
// laid beside it has rimed the hot plate -> the shock has cracked the plate down its ridge and snapped a strap -> the
// elementalist has it by its lower corner and hauls it off the staggering foe, the plate hanging from its one strap
// (Fire, then Volatile Frost, more for each Armor).
// Anchors: the plate is placed FROM two contacts: its lower corner (image point) in his far fist (his near palm on its lower edge beside it) and its far strap
// (image point) on the foe's measured shoulder; every mark on it is given in the plate's own pixels.
// Layers: foe; hero; plate; the inks, rime, crack and torn strap on it; his fist over its corner; steam.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_strip_the_plate', C = hy.card(id, { land: [680, 300], course: 'frost' });
  P.inkDefs(C);
  const F = hy.foe(C, 'pulled', { at: [870, 606], h: 500 }), sh = EL.onFoe(F, 0.74, 0.42);
  const sc = 1.08, at = [352, 506], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: -24, head: 2, hand_n: 40, thigh_n: -52, shin_n: 50, thigh_f: 40, shin_f: 16, hand_f: 30 };
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [sh[0] - 196, sh[1] + 150], { sh: [-110, -10], el: [20, 110] }).pose;
  const g = EL.hero(C, pose, at, sc, o).grip();
  const cI = [118, 968], sI = [664, 280], ps = Math.hypot(sh[0] - g[0], sh[1] - g[1]) / Math.hypot(sI[0] - cI[0], sI[1] - cI[1]), pa = (Math.atan2(sh[1] - g[1], sh[0] - g[0]) - Math.atan2(sI[1] - cI[1], sI[0] - cI[0])) * 180 / Math.PI, PA = q => P.pinAt(cI, g, pa, ps, q);
  // his near palm takes the plate's lower edge beside his fist (a point of the tassets, through the plate's placement)
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), PA([300, 930]), { sh: [-90, 10], el: [30, 130] }).pose;
  const R = EL.hero(C, pose, at, sc, o);
  P.ground(C, 340, 160, 604);
  R.put();
  EL.pin(C, id, cI, g, pa, ps, { filter: 'url(#fig)' });
  // on the plate: the fire ink and the iron glowing under it; the frost ink beside it, riming the neck rim and running
  EL.glow(C, PA([230, 520]), 110 * ps / 0.27, 'fire', 0.85);
  EL.inkStroke(C, [[130, 400], [210, 500], [270, 600], [300, 700]].map(PA), 24, 'fire', { drips: 1 });
  EL.inkBlot(C, PA([520, 430]), 24, 'frost', { runs: 2 });
  P.rime(C, [[226, 100], [300, 122], [380, 112], [462, 82]].map(PA), 9);
  S.iciclesOn(C, [PA([440, 838]), PA([640, 800])].sort((a, b) => a[0] - b[0]), 22);
  // the crack the shock has opened down the ridge: dark, with a lit lip, a branch off it
  { const cr = [[346, 84], [356, 250], [372, 420], [364, 560], [392, 700], [404, 832]].map(PA), dd = 'M' + cr.map(q => f(q[0]) + ',' + f(q[1])).join('L'), br = [[372, 420], [430, 470], [452, 540]].map(PA);
    C.raw(`<path d="${dd}" fill="none" stroke="#050302" stroke-width="5.5" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="#dfe8ee" stroke-width="1.4" transform="translate(2,1)" stroke-linejoin="round"/><path d="M${br.map(q => f(q[0]) + ',' + f(q[1])).join('L')}" fill="none" stroke="#050302" stroke-width="3"/>`); }
  // the snapped strap: its leather torn at the plate's near buckle, the stub hanging
  { const b = PA([66, 330]), e = [b[0] - 26, b[1] + 44]; C.cel(poly([[b[0] - 9, b[1] - 6], [b[0] + 9, b[1] - 4], [e[0] + 12, e[1] - 4], [e[0] + 4, e[1] + 6], [e[0] - 2, e[1] - 2], [e[0] - 8, e[1] + 4]]), '#5a3a24', { w: 3, tone: 0.2, hatch: 0.2 }); }
  R.over(['hand_f', 'hand_n']);
  for (const k of [0, 1, 2]) P.dry(C, [[g[0] + 60 + k * 30, g[1] - 110 - k * 26], [g[0] + 28 + k * 30, g[1] - 86 - k * 26]], 5, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false });   // the haul
  P.puffs(C, PA([300, 420]), 150, { w: 30, n: 5, drift: -0.2, col: '#eef0ec', shade: '#7a8a96', op: 0.6, curls: 0 });
  return C.svg();
};
