'use strict';
// The Chymical Wedding (hybrid, legendary): the transmuter holds two great flasks high, one red, one clear, and pours
// them together over the foes' line in two crossing arcs; where they meet over the foes, steam and flame burst up
// together. Both streams fall under gravity from the flasks' mouths; the burst is where they cross.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('al_chymical_wedding', { land: [690, 220] });
  const RIG = 'alchemist_transmuter', O = { at: [190, 470], scale: 0.74, hide: ['flask', 'crucible'] };
  let pose = { torso: -6, head: -14, thigh_n: -24, shin_n: 20, thigh_f: 22, shin_f: 2 };
  pose = S.ik(C, RIG, pose, O, 'n', [236, 150]);
  pose = S.ik(C, RIG, pose, O, 'f', [326, 74]);
  const R = hy.heroProbe(C, RIG, pose, O);
  const F = S.foes(C, [{ pose: 'recoil', x: 640, h: 370 }, { pose: 'cower', x: 810, h: 360 }, { pose: 'recoil', x: 970, h: 370 }]);
  // the two vessels from the alchemist's own stock, gripped low round the body (so each reaches forward of the face) and tipped to pour: the red-figured Greek-fire
  // jar and the clear aqua fortis bottle; each stream leaves its own mouth
  R.draw();
  const vessel = (id, hand, rot, h) => { const r = rot * Math.PI / 180, R2 = v => [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];
    const c = R2([0, -h * 0.34]), at = [hand[0] + c[0], hand[1] + c[1]]; hy.obj(C, id, { at, h, rot }); const m = R2([0, -h / 2]); return [at[0] + m[0], at[1] + m[1]]; };
  const m1 = vessel('al_greek_fire', R.J('hand_n'), 128, 200), m2 = vessel('al_aqua_fortis', R.J('hand_f'), 84, 184);
  // each stream leaves its mouth forward and arcs over to one meeting point above the middle foe, the water from the
  // higher bottle in a high arc, the fire from the jar low and flat, so the two come in at different angles and cross there
  const M = [F[1].top[0] - 20, F[1].top[1] - 70];
  const arc = (m, mid, end) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, s = 1 - t; pts.push([s * s * m[0] + 2 * s * t * mid[0] + t * t * end[0], s * s * m[1] + 2 * s * t * mid[1] + t * t * end[1]]); } return pts; };
  const fireP = arc(m1, [(m1[0] + M[0]) / 2 + 20, Math.min(m1[1], M[1]) - 40], [M[0] + 30, M[1] + 10]), waterP = arc(m2, [(m2[0] + M[0]) / 2 - 10, Math.min(m2[1], M[1]) - 120], [M[0] - 20, M[1] + 6]);
  hy.stream(C, 'water', waterP, 30, { source: m2 });
  hy.stream(C, 'fire', fireP, 30, { source: m1 });
  // the wedding: steam and flame bursting up together where the streams cross
  const cross = M;
  hy.E.burst(C, 'water', [cross[0] + 10, cross[1] - 6], 110, [0.4, -1]);
  hy.E.burst(C, 'fire', cross, 120, [-0.3, -1]);
  return C.svg();
};
