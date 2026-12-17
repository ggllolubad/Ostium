'use strict';
// Wash Bowl. Crouched low, the bowl in both hands, just flung.
// Chain: the elementalist swings the wash bowl low, its mouth to the foes -> the ink in it has left the lip as one body
// of water and rolls down the line as a breaking wave: a low back, a trough, a crest that curls over the first foe, the
// shallow run of it already round every foe's feet -> the bowl held two inks: bands of the second (toxin green) run
// through the blue water from the bowl's mouth to the curl (2 of the attuned course to every foe, then 2 of the next).
// Anchors: the bowl is placed FROM his two hands (far fist on the rim's upper end, near palm under the foot); the
// wave's tail is the bowl's traced water face and lower lip (trace/el__el_wash_of_colour.json); its crest is placed from
// the first foe's measured front edge, so the lip stops short of its hood and its eyes stay clear.
// Layers: far foes, first foe; the hero; the bowl; the wave; the green bands in it; the bowl's mouth; foam and thrown
// drops; his two hands again over the bowl.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_wash_of_colour', C = hy.card(id, { land: [760, 380], course: 'water' });
  P.inkDefs(C);
  const floor = 604;
  const F3 = hy.foe(C, 'stand', { at: [1054, floor], h: 340, back: true }), F2 = hy.foe(C, 'stand', { at: [984, floor + 2], h: 386, back: true }), F1 = hy.foe(C, 'stand', { at: [896, floor + 4], h: 424 });
  // the hero: crouched, the far fist forward and up, the near palm straight under it (the bowl's rim and foot)
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, at = [176, 500], sc = 1.0, ro = { at, scale: sc, rot: C.tilt, hide: o.hide };
  let pose = { torso: 26, head: -16, thigh_n: -56, shin_n: 70, thigh_f: 40, shin_f: 10, hand_f: -20, hand_n: 30 };
  const G0 = [352, 392];
  pose = S.reach('elementalist', pose, ro, '_f', G0, { sh: [-120, 10], el: [0, 110] }).pose;
  pose = S.reach('elementalist', pose, ro, '_n', [G0[0] + 4, G0[1] + 144], { sh: [-80, 40], el: [0, 120] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  // the bowl, from the hands: its rim's upper end in the far fist, its foot in the near palm
  const T = S.feats('el__' + id), face = T.regions.face, gI = [70, 372], footI = [850, 1030];
  const sI = Math.hypot(pm[0] - g[0], pm[1] - g[1]) / Math.hypot(footI[0] - gI[0], footI[1] - gI[1]), rot = (Math.atan2(pm[1] - g[1], pm[0] - g[0]) - Math.atan2(footI[1] - gI[1], footI[0] - gI[0])) * 180 / Math.PI;
  const toC = q => P.pinAt(gI, g, rot, sI, q), fc = face.reduce((a, q) => [a[0] + q[0] / face.length, a[1] + q[1] / face.length], [0, 0]);
  const xs = face.map(q => q[0]), lipHi = toC(face[xs.indexOf(Math.min(...xs))]), lipLo = toC(face[xs.indexOf(Math.max(...xs))]), Fc = toC(fc), rr = rot * Math.PI / 180, m = [Math.sin(rr), -Math.cos(rr)];
  P.ground(C, 200, 170, 602);
  R.put();
  EL.pinPart(C, id, gI, g, rot, sI, T.regions.body);
  // ---- the water wave. Its tail is the bowl's lower lip; its head is set from the first foe's front edge at breast height
  const fx = EL.onFoe(F1, 0.52, 0)[0], cy = EL.onFoe(F1, 0.52, 0)[1], tip = [fx - 10, cy + 6], D = tip[0] - lipLo[0], X = k => lipLo[0] + D * k;
  const back = [[lipLo[0] - 36, lipLo[1] - 58], [X(0.12), lipLo[1] - 64], [X(0.3), floor - 98], [X(0.46), floor - 104], [X(0.6), cy + 84], [X(0.72), cy + 4], [X(0.82), cy - 48], [tip[0] - 36, cy - 64], [tip[0] - 8, cy - 42], tip];
  const under = [[tip[0] - 22, cy + 2], [tip[0] - 46, cy - 6], [tip[0] - 64, cy + 22], [tip[0] - 66, cy + 84], [tip[0] - 50, floor - 86], [tip[0] - 14, floor - 52]];
  const run = [[tip[0] + 40, floor - 40], [tip[0] + 100, floor - 46], [tip[0] + 170, floor - 34], [tip[0] + 240, floor - 40], [1130, floor - 30]];
  const body = [...back, ...under, ...run, [1140, 660], [lipLo[0] - 60, 660], [lipLo[0] - 40, lipLo[1] + 30], [lipLo[0] - 50, lipLo[1] - 20]];
  const W = Object.assign({}, EL.INKC.water, { deep: '#12294a', mid: '#4a86c0', lit: '#bfe0f2' });
  const off = (L, d) => L.map(q => [q[0], q[1] + d]);
  const wcid = EL.waterMass(C, body, W, { lo: [tip[0] - 120, floor + 20], hi: [tip[0] - 30, cy - 60],
    shade: [[...under, [tip[0] + 10, floor - 30], [tip[0] - 20, cy + 40], [tip[0] - 4, cy + 6]]],
    flow: [off(back.slice(3, 8), 14), [[tip[0] - 30, floor - 60], [tip[0] - 54, cy + 90], [tip[0] - 56, cy + 30], [tip[0] - 40, cy + 4]], off(back.slice(4, 7), 96), off(run, 12), [[X(0.2), floor - 26], [X(0.5), floor - 44], [X(0.78), floor - 20]], off(run, 28)] });
  // ---- the second ink is IN the wave: bands of toxin green drawn through the water along its own flow, from the
  // bowl's mouth up the wave's back to the curl (clipped to the wave's body), each band edged darker and lit along it
  const TX = Object.assign({}, EL.INKC.toxin, { body: '#7c9230', lit: '#d2dc8c', dark: '#2a3410' });
  const band = (L, w, op) => C.raw(`<g clip-path="url(#${wcid})">${CK.drybrush(C.r, L, w + 5, TX.dark, { dry: 0.35, op: op * 0.55, bristles: 7, profile: t => 0.3 + 0.7 * Math.sin(Math.PI * t) })}${CK.drybrush(C.r, L, w, TX.body, { dry: 0.3, op, bristles: 8, profile: t => 0.3 + 0.7 * Math.sin(Math.PI * t) })}${CK.drybrush(C.r, L.map(q => [q[0], q[1] - w * 0.22]), w * 0.3, TX.lit, { dry: 0.8, op: op * 0.8, body: false, bristles: 3, profile: t => Math.sin(Math.PI * t) })}</g>`);
  band(off(back.slice(0, 9), 30), 19, 0.95); band(off(back.slice(1, 8), 62), 15, 0.9); band([[X(0.05), floor - 12], [X(0.3), floor - 40], [X(0.55), floor - 34], [tip[0] - 58, cy + 70], [tip[0] - 50, cy + 14]], 13, 0.85);
  band(off(run.slice(0, 4), 20), 9, 0.7);
  // the bowl's mouth (its traced water face, so the ladle lies under it): the same water, the same green through it
  const fcC = face.map(toC);
  const mcid = EL.waterMass(C, fcC, W, { lo: lipLo, hi: lipHi, edge: 2 });
  C.raw(`<g clip-path="url(#${mcid})">${CK.drybrush(C.r, [[lipHi[0] + 20, lipHi[1] + 24], [Fc[0] + 4, Fc[1] - 2], [lipLo[0] - 8, lipLo[1] - 34]], 16, TX.body, { dry: 0.3, op: 0.95, bristles: 7 })}${CK.drybrush(C.r, [[lipHi[0] + 44, lipHi[1] + 44], [Fc[0] + 22, Fc[1] + 16], [lipLo[0] + 2, lipLo[1] - 14]], 9, TX.lit, { dry: 0.7, op: 0.7, body: false, bristles: 3 })}</g>`);
  // foam: along the breaking lip, clawing toward the foe; a little on the toxin's small crest; where the run meets feet
  EL.foam(C, [[tip[0] - 96, cy - 30], [tip[0] - 70, cy - 54], [tip[0] - 40, cy - 64], [tip[0] - 12, cy - 44], [tip[0] - 2, cy - 4]], 13, { dir: [0.7, 0.7], claws: 4, seed: 2 });
  EL.foam(C, [[tip[0] - 16, floor - 56], [tip[0] + 22, floor - 46]], 7, { dir: [1, -0.3], claws: 1, seed: 3 });
  EL.foam(C, [[tip[0] + 150, floor - 38], [tip[0] + 178, floor - 36]], 5, { dir: [1, -0.3], claws: 1, seed: 1 });
  for (const [dx, dy, r, d] of [[20, -70, 7, [1, -0.5]], [44, -34, 4.5, [1, 0.1]], [-30, -96, 5.5, [0.4, -1]], [58, -88, 3.5, [1, -0.6]]]) EL.drop(C, [tip[0] + dx, cy + dy], r, 'water', d);
  R.over(['hand_f', 'hand_n']);
  return C.svg();
};
