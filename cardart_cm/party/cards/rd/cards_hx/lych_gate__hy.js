'use strict';
// Lych Gate. Chain: the Hexweaver leads a hexed foe by its Hex cord under the roofed churchyard gate -> there its
// coffin stands waiting, open, and the foe is already standing in it, the lid leaning on the post beside it -> the
// curse she holds has become a promise ("Here the coffin waits, and here the curse turns to a promise.").
// Anchor: the gate's traced frame (trace/hx__lych_gate.json: the posts, the tie beam's under edge, the feet). The
// coffin stands on the gate's ground line centred between the traced inner edges of the posts, its head just under
// the traced beam; the foe stands inside it on the same ground; the lid leans on the right post's traced inner edge;
// she stands outside the left post; the cord runs from the foe's Hex knot to her measured far fist.
// Layers: gate -> coffin (open box, lining) -> foe -> the coffin's walls again in front of the foe's edges -> foe's
// Hex cord -> lid -> hero -> the cord to her far fist -> both fists redrawn (near on her hip, far on the cord).
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
module.exports = () => {
  const C = hy.card('lych_gate', { land: [700, 300] }); P.inkDefs(C);
  const G = X.feats('lych_gate'), gs = 0.58, gp = X.pinPlan('lych_gate', [549, G.points.feetL[1]], [690, 602], 0, gs);
  const pin = gp.at(G.points.postL_in), pout = gp.at(G.points.postL_out), pRin = gp.at(G.points.postR_in), beam = gp.at(G.points.beamBot)[1], ground = 602;
  const postLx = (pin[0] + pout[0]) / 2;
  gp.put(C);
  // the coffin: centred in the gateway, its head just under the beam
  const cx = (pin[0] + pRin[0]) / 2, cH = ground - beam - 22, cW = Math.min(205, (pRin[0] - pin[0]) * 0.68);
  const cf = X.coffin(C, cx, ground - 4, cH, cW, 'back');
  // the foe stands in it, its feet on the coffin's foot, its hood well under the coffin's head
  const Fo = hy.foe(C, 'stand', { at: [cx + 6, ground - 10], h: Math.max(330, Math.round(cH * 0.9)) });
  X.coffin(C, cx, ground - 4, cH, cW, 'front');
  const hc = X.hexCord(C, Fo, { w: 6 });
  // the lid, leaning on the right post's inner edge
  X.coffinLid(C, [pRin[0] - 34, ground - 2], cH * 0.98, cW * 0.98, 9);
  // her: outside the left post, near fist set on her hip (elbow back), far arm forward and low holding the cord taut
  const sc = 1.1, o = { at: [250, 372], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -2, head: 2, thigh_n: -8, shin_n: 6, thigh_f: 12, shin_f: -4 };
  const near = X.reach(base, o, 'n', [238, 352], { sh: [-60, 200], el: [-160, 160], step: 3 });
  const far = X.reach(near.pose, o, 'f', [400, 430], { sh: [-60, 200], el: [-120, 90], step: 3 }), pose = far.pose;
  const R = X.probe(pose, o), fn = X.fist(R, 'n'), ff = X.fist(R, 'f');
  X.draw(C, pose, o);
  // the cord: from the foe's Hex knot out of the coffin, sagging across the gateway and in front of the post, to her fist
  const k = hc.knot, sag = [(k[0] + ff[0]) / 2, Math.max(k[1], ff[1]) + 40];
  S.rope(C, [k, X.lerp(k, sag, 0.5), sag, X.lerp(sag, ff, 0.5), ff], 6, CORD);
  S.rope(C, [ff, [ff[0] - 6, ff[1] + 30], [ff[0] + 2, ff[1] + 58]], 5, CORD); X.fray(C, [ff[0] + 2, ff[1] + 58], 95, 9);
  X.knot(C, k, 9, 0, CORD);
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  if (process.env.HXDBG) console.warn('  HY lych_gate: near ' + near.d.toFixed(1) + ' far ' + far.d.toFixed(1) + ' fn ' + fn.map(Math.round) + ' postLx ' + postLx.toFixed(1) + ' beam ' + beam.toFixed(1) + ' coffin ' + [cx, cH, cW].map(Math.round) + ' foe top ' + Fo.top.map(Math.round));
  return C.svg();
};
