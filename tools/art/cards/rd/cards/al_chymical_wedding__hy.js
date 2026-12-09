'use strict';
// The Chymical Wedding (hybrid, legendary): the transmuter holds two great flasks high, one red, one clear, and pours
// them together over the foes' line in two crossing arcs; where they meet over the foes, steam and flame burst up
// together. Both streams fall under gravity from the flasks' mouths; the burst is where they cross.
const hy = require('../hy');
const S = require('../scene2');
const { capsule, smooth, f } = require('../kit');
module.exports = () => {
  const C = hy.card('al_chymical_wedding', { land: [690, 220] });
  const RIG = 'alchemist_transmuter', O = { at: [190, 470], scale: 0.74, hide: ['flask'] };
  let pose = { torso: -6, head: -14, thigh_n: -24, shin_n: 20, thigh_f: 22, shin_f: 2 };
  pose = S.ik(C, RIG, pose, O, 'n', [400, 196]);
  pose = S.ik(C, RIG, pose, O, 'f', [330, 120]);
  const R = hy.heroProbe(C, RIG, pose, O);
  const F = S.foes(C, [{ pose: 'recoil', x: 640, h: 370 }, { pose: 'cower', x: 810, h: 360 }, { pose: 'recoil', x: 970, h: 370 }]);
  R.draw();
  // the two flasks tipped forward in the hands, mouths down toward the foes
  const flask = (hand, ang, body, glint) => { const a = ang * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], at = (k, w) => [hand[0] + u[0] * k + n[0] * w, hand[1] + u[1] * k + n[1] * w];
    C.raw('<g filter="url(#fig)">');
    C.cel(capsule(at(44, 0), at(104, 0), 15, 12), '#c8d4d8', { w: 4, rough: false });
    C.cel(smooth([at(-36, 0), at(-26, -36), at(6, -50), at(40, -30), at(50, 0), at(40, 30), at(6, 50), at(-26, 36)], true, 0.75), body, { w: 4.5, rough: false, light: smooth([at(-20, -28), at(10, -40), at(14, -30), at(-14, -18)], true, 0.5), li: glint });
    C.raw('</g>');
    return at(110, 0); };
  const m1 = flask(R.J('hand_n'), 30, '#b8281c', 'rgba(255,200,180,0.6)'), m2 = flask(R.J('hand_f'), 34, '#a8c8d4', 'rgba(255,255,255,0.7)');
  // each stream leaves its mouth forward and falls; they cross over the middle foe
  const X = [F[1].top[0] - 10, F[1].top[1] - 90];
  const arc = (m, mid, end) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, s = 1 - t; pts.push([s * s * m[0] + 2 * s * t * mid[0] + t * t * end[0], s * s * m[1] + 2 * s * t * mid[1] + t * t * end[1]]); } return pts; };
  const fireP = arc(m1, [X[0] - 160, X[1] - 120], [F[2].top[0] - 10, F[2].top[1] + 20]), waterP = arc(m2, [X[0] - 40, X[1] - 170], [F[0].top[0] + 10, F[0].top[1] + 20]);
  hy.stream(C, 'water', waterP, 30, { source: m2 });
  hy.stream(C, 'fire', fireP, 30, { source: m1 });
  // the wedding: steam and flame bursting up together where the streams cross
  const cross = (() => { let b = null; for (const p of fireP) for (const q of waterP) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!b || d < b.d) b = { d, p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] }; } return b.p; })();
  hy.E.burst(C, 'water', [cross[0] + 10, cross[1] - 6], 110, [0.4, -1]);
  hy.E.burst(C, 'fire', cross, 120, [-0.3, -1]);
  return C.svg();
};
