'use strict';
// Soot (repair 2026-12-21). Before a great cold hearth: he has scooped a palmful of soot out of it and blows it hard off his flat hand -> it goes up in a thick black cloud into the face of the foe bending over him ->
// inside the black the course kindles; the foe screws its eyes shut, a hand grinding at them.
// Anchor: lips, palm, the foe's face on one rising line. Layers: hearth -> foe -> cloud -> what kindles in it -> him -> hand with soot.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_soot', { land: [620, 270], course }), [c0, c1, c2, cl] = M.CC[course]; E.greatHearth(C, {}); const r = PV.rng11(8);
  const ctr = [610, 262], F = { spine: [[1080, 760], [1066, 600], [1030, 450], [960, 330], [896, 266]], k: 1.42, face: -1, head: 6, L: ctr, lit: cl, eyes: 'slit', seed: 5, glow: 0.34, near: { el: [900, 600], wr: [800, 520], hand: 'open', sh: [990, 420] } }; PV.halo(C, [860, 260], 340, 0.4, '#b8a888'); const Q = PV.cloak(C, F), face = Q.headC;
  const wr = [330, 440], H = E.handCup(C, wr, -8, 0.92, { course }), pm = H.P(74, -40);
  // the soot: a thin start at the palm, a great rolling black mass at the face
  const way = [pm, [pm[0] + 60, pm[1] - 34], [ctr[0] - 40, ctr[1] + 40], ctr, [ctr[0] + 90, ctr[1] - 40]]; PV.halo(C, ctr, 330, 0.5, '#c8b898'); const g = [ctr[0] + 4, ctr[1] + 4]; E.faceClip(C, Q, () => { E.sootCloud(C, way, 18, 168, { seed: 7, g, glow: cl });
  M.hit(C, course, [ctr[0] + 6, ctr[1] + 6], 108, { dir: [1, -0.4], avoid: Q.eyesAt }); for (const [x, y, z] of [[-120, 66, 7], [-70, 20, 9], [104, -60, 9], [60, 90, 7], [130, 30, 6]]) M.grain(C, course, [ctr[0] + x, ctr[1] + y], z, { seed: x + 200 });
  E.sootCloud(C, way, 18, 168, { seed: 7, g, glow: cl, part: 'front' }); });
  E.eyes(C, Q, 1.42, { slit: true, tilt: 12 });
  const R = M.mage(C, { torso: 4, head: -14 }, { at: [96, 700], scale: 1.5, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1 } }); R.draw({ near: false }); R.eye();
  { const m = R.mouth(); U(C, [m, [(m[0] + pm[0]) / 2, (m[1] + pm[1]) / 2 - 8], [pm[0] + 8, pm[1] - 6]]); }
  H.draw('far'); { const q = [[-46, 18], [-34, -4], [-12, -22], [8, -26], [30, -14], [46, 6], [54, 20], [10, 26]].map(p => H.P(74 + p[0], -16 + p[1])); C.raw(`<path d="${smooth(q, true, 0.8)}" fill="#0d0a09" stroke="#000" stroke-width="3"/><path d="${smooth(q.slice(1, 5), false)}" stroke="#7a6e64" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); for (let i = 0; i < 70; i++) { const p = H.P(74 + (r() - 0.5) * 80, -16 + (r() - 0.7) * 40); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1 + r() * 2.4)}" fill="${r() < 0.3 ? '#5a5048' : '#070505'}"/>`); } }
  R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw('near'); R.veins('n', course, 1, 0.46, 0.95);
  return C.svg();
};
// his breath: a few thin pale lines from the lips over the palm
function U(C, q) { for (const o of [-7, 0, 8]) C.raw(`<path d="${M.taper(PV.curve(q.map((p, i) => [p[0], p[1] + o * (0.3 + i * 0.5)]), 16), 1, 3.4)}" fill="#e8e0d0" opacity="0.6"/>`); }
module.exports.courses = true;
