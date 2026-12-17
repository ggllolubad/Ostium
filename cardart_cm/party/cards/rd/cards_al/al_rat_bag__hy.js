'use strict';
// Rat Bag. Chain: the alchemist carries the plague sack low at his side, its gathered neck tied and clenched in his
// hanging near fist, the weight of the rats sagging in its bottom -> its seam has burst low on the side toward the foes
// -> rats are spilling out of the split: one squeezing out head first, one dropping to the floor -> more run along the
// floor at the foes -> one is already up the nearest foe's cloak, another at the feet of the foe beyond it (Apply 2
// Toxin; the rite passes it down the line). A faint green reek comes off the split and trails after them.
// Anchors: the near fist is solved onto a point straight down (a little forward) from the measured shoulder, so the arm
// hangs; the sack hangs from that fist by its tie (the tie at the fist's centre, the sack swung a little toward the
// foes); the rats come from the sack's computed split; the floor rats stand on the floor line; the climbing rat lies on
// the target foe's measured front outline, the running one at the second foe's feet.
// Layers: the far foe -> the target -> rats on/at them -> eyes -> the alchemist -> the sack -> his fist over its neck
// -> the rat squeezing out of the split -> the rat dropping -> the floor rats -> the reek.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rat_bag', { land: [780, 320] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', rk = 0.8;
  const F2 = hy.foe(C, 'stand', { at: [990, 612], h: 410, back: true });
  const F = hy.foe(C, 'cower', { at: [790, 612], h: 448 });
  // a rat up the target's cloak, on its front edge, head up; another at the far foe's feet, rearing at its hem
  const fr = F.outline.slice(0, 5), onFront = fr.reduce((b, q) => (Math.abs(q[1] - 470) < Math.abs(b[1] - 470) ? q : b));
  A.rat(C, [onFront[0] + 30, onFront[1]], -72, rk, { leap: true });
  const hem = F2.outline[0];
  A.rat(C, [hem[0] - 24, floorY - 40], -30, rk * 0.9, { leap: true });
  A.foeEyes(C, F); A.foeEyes(C, F2);
  // the alchemist, whole, standing; his near arm hangs with the sack, his far arm low behind him
  const scale = 0.88, at = [200, floorY - 262 * 0.88], base = { torso: -3, head: 6, thigh_n: -8, thigh_f: 10 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  // the far arm hangs a little behind him (its rest pose holds a flask up; that is solved away first)
  const hip0 = A.hero(C, base, o).J('pelvis'), bfar = A.reach(C, base, 'f', [hip0[0] - 26, hip0[1] + 50], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  Object.assign(base, { upperarm_f: bfar.pose.upperarm_f, forearm_f: bfar.pose.forearm_f });
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n'), Lu = Math.hypot(...[0, 1].map(i => R0.J('forearm_n')[i] - sh[i])) + Math.hypot(...[0, 1].map(i => R0.J('hand_n')[i] - R0.J('forearm_n')[i]));
  const hangT = [sh[0] + Lu * 0.3, sh[1] + Lu * 0.93];
  const bn = A.reach(C, base, 'n', hangT, Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  P.ground(C, at[0] + 20, 190, floorY + 4, 0.45);
  R.put();
  // the sack, hanging from the fist by its tie, swung a little toward the foes
  const SK = A.sack(C, [nf[0] + 2, nf[1] + 8], -12, 1.06);
  R.over(['hand_n']);
  // a rat squeezing out of the split, head first and down; one dropping to the floor below it, twisting
  const sp = SK.split;
  { const cid = 'out' + C.id_(); C.def(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M-50,-50H1200V700H-50Z ${smooth(SK.outline, true, 0.7)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`); A.rat(C, [sp[0] + 22, sp[1] + 10], 50, rk * 0.92, { leap: true }); C.raw('</g>'); }
  A.rat(C, [sp[0] + 110, floorY - 84], 14, rk, { leap: true });
  // the floor rats, running at the foes: two, apart, each its own size and stride
  A.rat(C, [580, floorY - 28], -6, rk * 0.95, { leap: true });
  A.rat(C, [700, floorY - 20], 4, rk * 0.8, { leap: false });
  // the reek: low, off the split and trailing after them along the floor
  S.smoke(C, [[sp[0] + 10, sp[1] + 4], [sp[0] + 80, sp[1] + 40], [520, floorY - 44], [700, floorY - 60]], 30, { col: '#97a048', shade: '#3e4a1a', op: 0.32 });
  require('fs').appendFileSync(dbg, `ratbag bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} split ${sp.map(Math.round)} bottom ${SK.bottom.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
