'use strict';
// Flint. Close, breast up: the flint lying on his open near palm, his far fist bringing the steel down across it.
// Chain: the elementalist strikes his steel down the flint's edge -> a shower of sparks leaps from the blow -> they fly
// out over the whole line of foes -> each spark that lands sets the ink on a foe's breast flaring (the attuned course to
// every foe, then a Volatile of another).
// Anchors: the flint lies on his near palm (the stone's own image point); the steel's tip is on the flint's edge (image
// points of both) and its butt in his far fist; every spark starts at that contact and ends on a foe's ink, which is on
// the foe's measured breast.
// Layers: far foes and their ink; hero; flint; his palm's fingers over the stone; steel; his fist over it; sparks; flares.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_chain_of_ink', C = hy.card(id, { land: [640, 300], course: 'fire' });
  P.inkDefs(C);
  const Fs = [hy.foe(C, 'recoil', { at: [800, 608], h: 400 }), hy.foe(C, 'stand', { at: [930, 604], h: 380, back: true }), hy.foe(C, 'stand', { at: [1046, 600], h: 350, back: true })];
  const inks = Fs.map((F, i) => EL.onFoe(F, 0.6, 0.4));
  Fs.forEach((F, i) => EL.inFoe(C, F, () => EL.inkBlot(C, inks[i], 20 - i * 2, 'fire', { runs: 1 + (i % 2), a: i * 40 })));
  const sc = 1.9, at = [120, 760], o = { hide: ['sign', 'book'], hand: 'hand_n' };
  let pose = { torso: 8, head: 4, thigh_n: -10, shin_n: 12, thigh_f: 10, hand_n: 74, hand_f: -30 };
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [440, 506], { sh: [-70, 10], el: [40, 130] }).pose;
  const pm = EL.hero(C, pose, at, sc, o).palm(), s = 0.25, cI = [420, 300], T = q => P.pinAt(cI, [pm[0] + 6, pm[1] - 26], -8, s, q), hit = T([700, 96]);
  // the steel: the cut-out's own striker, its point on the flint's upper edge, its butt up and back in his fist
  const tI = [955, 404], bI = [1236, 356], sL = 0.42, ang = -58, butt = [hit[0] + Math.cos(ang * Math.PI / 180) * Math.hypot(bI[0] - tI[0], bI[1] - tI[1]) * sL, hit[1] + Math.sin(ang * Math.PI / 180) * Math.hypot(bI[0] - tI[0], bI[1] - tI[1]) * sL];
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [butt[0] + 10, butt[1] - 30], { sh: [-150, -40], el: [0, 72] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), sa = Math.atan2(g[1] - hit[1], g[0] - hit[0]) * 180 / Math.PI - Math.atan2(bI[1] - tI[1], bI[0] - tI[0]) * 180 / Math.PI, ss = Math.max(0.62, Math.hypot(g[0] - hit[0], g[1] - hit[1]) / Math.hypot(bI[0] - tI[0], bI[1] - tI[1]));   // the steel runs on through his fist and out above it
  R.put();
  EL.pinPart(C, id, cI, [pm[0] + 6, pm[1] - 26], -8, s, [[-10, -10], [900, -10], [900, 546], [-10, 546]]);
  R.over(['hand_n']);
  EL.pinPart(C, id, tI, hit, sa, ss, [[930, 300], [1270, 300], [1270, 460], [930, 460]]);
  R.over(['hand_f']);
  for (const k of [0, 1]) P.dry(C, [[g[0] + 8 + k * 16, g[1] - 80 - k * 6], [g[0] + 2 + k * 12, g[1] - 40 - k * 4]], 5, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false });   // the blow coming down
  // the sparks: a hot flash at the contact, then each spark's own arc out to a foe's ink (and a few that fall short)
  C.glow(hit[0], hit[1], 60, '#ffd890', 0.95); EL.glow(C, hit, 110, 'fire', 0.6);
  inks.forEach((q, i) => { const pts = [], ap = [(hit[0] + q[0]) / 2, Math.min(hit[1], q[1]) - 70 - i * 34]; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([(1 - t) ** 2 * hit[0] + 2 * t * (1 - t) * ap[0] + t * t * q[0], (1 - t) ** 2 * hit[1] + 2 * t * (1 - t) * ap[1] + t * t * (q[1] - 6)]); }
    EL.spark(C, pts.slice(2), { w: 6 - i }); C.raw(FX.impact(C.r, 'fire', [q[0] + 2, q[1] - 22], 30 - i * 4, { dir: [1, -0.4] })); });
  for (const [dx, dy, L, w] of [[60, -60, 40, 4], [96, -20, 34, 3], [70, 30, 30, 3.4], [130, -70, 28, 2.6], [40, -96, 30, 3]]) EL.spark(C, [[hit[0] + dx * 0.25, hit[1] + dy * 0.25], [hit[0] + dx * 0.7, hit[1] + dy * 0.7 - 6], [hit[0] + dx + L * 0.5, hit[1] + dy + L * 0.2]], { w });
  return C.svg();
};
