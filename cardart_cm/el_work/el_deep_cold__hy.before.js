'use strict';
// Freeze. Standing square behind a plank held across his breast in both hands, like a bar.
// Chain: the foe is wet with water ink -> the elementalist's cold takes it: every wet patch on the foe has gone to
// ice, its runs to icicles, and the water round its feet to a sheet of cracked ice that holds it -> he stands behind
// his plank, frost lying along it (all Water on the target becomes Frost; Block).
// Anchors: the plank is placed FROM his two hands (two points of its own axis); the snow and icicles follow its traced
// top and bottom edges (trace/el__el_deep_cold.json); the ice on the foe is on its measured body and the sheet at its
// feet is drawn after it, so it stands IN the ice.
// Layers: foe; frozen patches and icicles (in and under the foe); the ice sheet over its feet; hero; plank; snow and
// icicles on the plank; his hands over it.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_deep_cold', C = hy.card(id, { land: [700, 300], course: 'frost' });
  P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [860, 600], h: 500 });
  // the water on it, frozen: each patch a plate of ice in the wet's own shape, its runs hanging as icicles
  const wet = [[0.72, 0.4, 26], [0.52, 0.62, 22], [0.36, 0.34, 28]].map(([v, u, r]) => ({ p: EL.onFoe(F, v, u), r }));
  EL.inFoe(C, F, () => wet.forEach(({ p, r }, i) => { EL.inkBlot(C, [p[0] + 3, p[1] + 4], r + 3, 'water', { runs: 0, a: i * 50 }); S.iceFace(C, CK.blob(C.r, p, r, 12, 0.35, 0.9), { cracks: 4 }); }));
  wet.forEach(({ p, r }) => S.iciclesOn(C, [[p[0] - r * 0.75, p[1] + r * 0.7], [p[0] + r * 0.7, p[1] + r * 0.74]], 40));
  // the water round its feet, frozen in its own outline: a flat sheet on the floor, drawn after the foe
  const fx = EL.onFoe(F, 0.02, 0.5)[0], sheet = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; sheet.push([fx + 10 + Math.cos(t) * (200 + 22 * Math.sin(t * 3 + 1)), 590 + Math.sin(t) * (26 + 5 * Math.sin(t * 2))]); }
  S.iceFace(C, sheet, { cracks: 6 });
  EL.coldDrift(C, [[fx - 190, 560], [fx - 60, 540], [fx + 90, 552], [fx + 220, 540]], 20, { seed: 4, shards: 0, op: 0.5 });
  // the hero behind his plank
  const sc = 1.1, at = [300, 492], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: 2, head: 2, thigh_n: -16, shin_n: 18, thigh_f: 16, hand_f: 60, hand_n: 20 };
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [318, 352], { sh: [-90, 0], el: [20, 72] }).pose;
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [474, 300], { sh: [-90, 0], el: [30, 130] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  const aI = [330, 236], bI = [900, 146], ps = Math.hypot(pm[0] - g[0], pm[1] - g[1]) / Math.hypot(bI[0] - aI[0], bI[1] - aI[1]), pa = (Math.atan2(pm[1] - g[1], pm[0] - g[0]) - Math.atan2(bI[1] - aI[1], bI[0] - aI[0])) * 180 / Math.PI, PL = q => P.pinAt(aI, g, pa, ps, q);
  P.ground(C, 310, 160, 604);
  R.put();
  EL.pin(C, id, aI, g, pa, ps, { filter: 'url(#fig)' });
  const T2 = S.feats('el__' + id), top = T2.lines.top.slice(2, -3).map(q => PL([q[0], q[1] + 10])), bot = T2.lines.bot.slice(3, -2).map(q => PL([q[0], q[1] - 8]));
  S.snowLedge(C, top, 11); S.iciclesOn(C, bot, 30);
  R.over(['hand_f', 'hand_n']);
  return C.svg();
};
