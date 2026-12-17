'use strict';
// Full Letting. Chain: the foe is beaten down to its knees over the wide letting basin (the card's own) on the floor
// -> the duelist brings his rapier down through it in one long finishing cut; the blade has just left it, carried on
// low past its front, blood flicking off the point (the stroke brushed in behind it; Finisher) -> a long wound stands
// open down the foe's front and all its blood is let at once, a heavy stream into the basin, which fills dark red
// (Bleed, more for each Momentum spent).
// Anchor: the rapier's point (rig tip). The foe's own front edge is set just beyond it (D.foeEdgeAt); the wound lies
// on its body (D.onFoe); the basin is placed FROM the wound's low end, its traced blood face under the stream's fall
// (trace/du_full_letting.json: blood ellipse, body outline). Layers: foe, basin, its near wall, blood face,
// stroke, wound, stream, hero, drops off the point.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_full_letting', { land: [680, 440] });
  const pose = { torso: 22, head: 14, upperarm_n: 35, forearm_n: -40, hand_n: -30, upperarm_f: -100, forearm_f: 0, thigh_n: -26, shin_n: 16, thigh_f: 16, shin_f: 30, cape: -40 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [372, 396], scale: 1.04, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const sh = R.J('upperarm_n'), tip = R.tip('rapier');
  const F = D.foeEdgeAt(C, 'kneel', tip[0] + 44, tip[1] - 30, { h: 530 });
  // the long wound down its front, on its body
  const w0 = D.onFoe(F, F.chest[1] - 64, 0.3), w1 = D.onFoe(F, F.chest[1] + 58, 0.16), wm = D.onFoe(F, F.chest[1] - 4, 0.2);
  // the basin, seen low: squashed to a flatter ellipse, standing on the floor under the fall of the stream
  const id = 'du_full_letting', T = D.feats(id), bw = 270, s = bw / T.w, sy = 0.55, ip = [T.w / 2, T.h / 2], wallI = 130;
  const bI = T.regions.blood, bcI = [bI.reduce((t, q) => t + q[0], 0) / bI.length, bI.reduce((t, q) => t + q[1], 0) / bI.length], yb = Math.max(...T.regions.body.map(q => q[1]));
  const bat = [w1[0] - 62 - (bcI[0] - ip[0]) * s, 598 - (yb + wallI - ip[1]) * s * sy], pt = q => [bat[0] + (q[0] - ip[0]) * s, bat[1] + (q[1] - ip[1]) * s * sy];
  P.ground(C, bat[0], 170, 598, 0.5); P.ground(C, 372, 190);
  const Tf = `translate(${f(bat[0])},${f(bat[1])}) scale(${s.toFixed(4)},${(s * sy).toFixed(4)}) translate(${-ip[0]},${-ip[1]})`;
  D.pin(C, id, [0, 0], [-9999, -9999], 0, 0.01);
  K.lit(C, () => { C.raw(`<g transform="${Tf}" filter="url(#fig)"><use href="#pin_${id}"/></g>`);
    // its near wall: from the traced rim's near edge straight down to the floor
    const near = S.chainOf(T.regions.body, 'near').filter((_, i) => i % 2 === 0).map(pt), low = near.slice().reverse().map(q => [q[0] * 0.985 + bat[0] * 0.015, q[1] + wallI * s * sy]);
    C.cel(K.poly([...near, ...low]), '#8a6a3a', { w: 3.5, hatch: 0.3, tone: 0.3, shadow: K.poly([...near.map(q => [q[0], q[1] + wallI * s * sy * 0.45]), ...low]) }); });
  const face = bI.map(pt), into = pt([bcI[0] + 40, bcI[1]]);
  D.bloodFace(C, face);
  P.dry(C, hy.swingArc(sh, tip, 78, 9), 24, C.pal[3], { dry: 0.9, op: 0.32, bristles: 6, body: false, profile: t => 0.2 + 0.8 * t });
  D.gash(C, [w0, wm, w1], 13, { well: false });
  for (const [t, L] of [[0.3, 20], [0.62, 26]]) { const q = [w0[0] + (w1[0] - w0[0]) * t - 2, w0[1] + (w1[1] - w0[1]) * t + 5]; D.bloodRun(C, [q, [q[0] - 1, q[1] + L]], 5, 3.4); }
  // the stream: out of the wound's low end, clear of the body, down into the blood
  D.pour(C, [[w1[0] + 2, w1[1] - 6], [w1[0] - 18, w1[1] + 6], [into[0] + 10, w1[1] + (into[1] - w1[1]) * 0.5], [into[0] + 2, into[1] - 16], into], 16, 8, { brk: 0.9, drops: 2 });
  D.landing(C, into, { w: 26 });
  // the stroke that made it, and the duelist carried through it, blade low
  K.lit(C, () => R.draw());
  for (const [dx, dy, r] of [[14, -12, 4.6], [30, -2, 3.6], [22, 14, 3.2]]) D.flyDrop(C, [tip[0] + dx, tip[1] + dy], [dx, dy], r);
  return C.svg();
};
