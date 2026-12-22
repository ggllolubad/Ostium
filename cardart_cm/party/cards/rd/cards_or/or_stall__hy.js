'use strict';
// Stall (urgent2 2026-12-22). A cattle pen at morning. She has a rope made fast through the hole in the foe's cleaver, a turn of it round the snubbing post in the middle of the pen, and she holds the tail with both hands -> the foe heaves back on its own weapon with all its weight and cannot get it free.
// The rope is on the steel, never on the foe. Anchor: the taut rope from blade to post. Layers: byre, beasts, rails, ground -> her -> post's back turns -> rope -> post -> foe, cleaver.
const K = require('../r2kit'), PV = require('../parts_pv'), HX = require('../parts_hx'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stall', { land: [640, 250] }), L = [880, 80], lit = '#fff0c8'; Y.cattlePen(C);
  const o = { at: [196, 420], scale: 1.12 }, n = [330, 344], fr = [392, 322], R = O.orac(C, 'oracle', { torso: -8, head: 6 }, o, { n, f: fr }); C.raw('<ellipse cx="190" cy="604" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.draw();
  const px = 476, py = 326, u = [Math.cos(174 / 57.2958), Math.sin(174 / 57.2958)], h = [812, 350], ck = 1.5;
  // rope: tail from her fists to the post, turns, then out to the cleaver
  U.ropeLine(C, [n, [360, 332], fr, [430, 324], [px, py + 14]], 12); C.raw(`<ellipse cx="${px + 10}" cy="596" rx="76" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`); PV.fbar(C, [[px, 596], [px, 400], [px + 3, 214]], 66, { pal: { base: '#7a5c42', dark: '#1e120b', lite: '#b48c64', edge: '#fff0cc' }, t: 12, grain: 16, dents: 3, seed: 6 }); X.body(C, `M${px - 32},220Q${px + 2},196 ${px + 38},220Q${px + 4},238 ${px - 32},220Z`, { col: '#c8a478', lite: '#fff6e0', w: 5, r: 4 }); for (const [y, e] of [[py - 14, 0], [py, 1], [py + 14, 0]]) U.ropeLine(C, [[px - 38, y + 5], [px, y + 11], [px + 42, y + 2]], 13); X.furrow(C, [[640, 604], [720, 598], [800, 590]], 7);
  // the foe, all its weight back
  const M = Y.foe(C, [[838, 594], [866, 512], [900, 430], [934, 352], [952, 304]], 0.76, -1, { L, lit, eyes: 'slit', seed: 5, head: -10, wind: 0.2 }); M.arm([944, 372], [880, 420], [h[0] + 34, h[1] - 2], null);
  const c = HX.steelCleaver(C, h, u, -1, ck), hole = c.q(94, 4); U.ropeLine(C, [[px + 40, py - 12], [(px + hole[0]) / 2, (py - 12 + hole[1]) / 2], [hole[0] - 4, hole[1]]], 12); C.raw(`<circle cx="${f(hole[0])}" cy="${f(hole[1])}" r="10" fill="none" stroke="#0c0906" stroke-width="5"/>`); U.ropeLine(C, [[hole[0] - 2, hole[1] - 2], [hole[0] - 22, hole[1] - 16], [hole[0] - 44, hole[1] - 4], [hole[0] - 26, hole[1] + 14], [hole[0] - 2, hole[1] + 2]], 10); X.tightKnot(C, [hole[0] - 46, hole[1] + 1], 180, 15);
  M.grip([h[0] + 24, h[1] - 3], 174, 1.05); M.arm([908, 380], [840, 452], [h[0] + 66, h[1] - 6], null); M.grip([h[0] + 62, h[1] - 7], 174, 1.05);
  R.topF(); U.ropeLine(C, [[300, 356], [n[0], n[1] + 2], [362, 334], [fr[0] - 4, fr[1] + 2]], 12); R.hand('f'); R.hand('n'); for (const [x, y, a, b] of [[556, 306, 550, 284], [590, 310, 592, 286], [526, 298, 512, 280]]) X.line(C, [[x, y], [a, b]], 3.6, '#fff8dc', 0.8);
  return C.svg();
};
